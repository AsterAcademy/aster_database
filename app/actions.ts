"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { assertPermission } from "@/lib/permissions";
import { normalizeFilename, validateFile, type AppRole } from "@/lib/domain";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

async function currentProfile() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Authentication required.");
  const { data, error } = await supabase
    .from("profiles")
    .select("id,organization_id,role")
    .eq("id", user.id)
    .single();
  if (error) throw error;
  return { supabase, profile: data as { id: string; organization_id: string; role: AppRole } };
}
export async function signIn(formData: FormData) {
  const values = signInSchema.parse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(values);
  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`);
  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}

const courseSchema = z.object({
  title: z.string().trim().min(3).max(120),
  section: z.string().trim().max(80).optional(),
  description: z.string().trim().max(4000).optional(),
});

export async function createCourse(formData: FormData) {
  const { supabase, profile } = await currentProfile();
  assertPermission(profile.role, "course:manage");
  const values = courseSchema.parse({
    title: formData.get("title"),
    section: formData.get("section") || undefined,
    description: formData.get("description") || undefined,
  });
  const slug = `${values.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}-${crypto.randomUUID().slice(0, 6)}`;

  const { data, error } = await supabase
    .from("courses")
    .insert({
      ...values,
      slug,
      organization_id: profile.organization_id,
      created_by: profile.id,
    })
    .select("id")
    .single();
  if (error) throw error;

  const { error: membershipError } = await supabase
    .from("course_memberships")
    .insert({
      course_id: data.id,
      profile_id: profile.id,
      membership_role: "instructor",
      enrollment_status: "active",
    });
  if (membershipError) throw membershipError;
  revalidatePath("/courses");
  redirect(`/courses/${data.id}`);
}

const submitSchema = z.object({
  assignmentId: z.string().uuid(),
  textResponse: z.string().trim().max(50000).optional(),
  submittedUrl: z.string().url().optional().or(z.literal("")),
});

export async function submitAssignment(formData: FormData) {
  const { supabase, profile } = await currentProfile();
  assertPermission(profile.role, "submission:own");
  const fileEntry = formData.get("submissionFile");
  const uploadedFile = typeof fileEntry === "string" ? null : fileEntry as File | null;
  const submissionFile =
    uploadedFile && (uploadedFile.size ?? 0) > 0 ? uploadedFile : null;
  const values = submitSchema.parse({
    assignmentId: formData.get("assignmentId"),
    textResponse: formData.get("textResponse") || undefined,
    submittedUrl: formData.get("submittedUrl") || undefined,
  });
  if (!values.textResponse && !values.submittedUrl && !submissionFile) {
    throw new Error("Add a written response, file, or supporting link before submitting.");
  }

  if (submissionFile) {
    const validation = validateFile(submissionFile, {
      maxBytes: 10 * 1024 * 1024,
      allowedMimeTypes: [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "text/csv",
        "text/plain",
        "image/jpeg",
        "image/png",
        "image/webp",
      ],
    });
    if (!validation.valid) throw new Error(validation.reason);
  }

  const { data: versionId, error } = await supabase.rpc("submit_assignment", {
    p_assignment_id: values.assignmentId,
    p_text_response: values.textResponse ?? null,
    p_submitted_url: values.submittedUrl || null,
  });
  if (error) throw error;

  if (submissionFile && versionId) {
    const filename = normalizeFilename(submissionFile.name);
    const storagePath = [
      "organizations",
      profile.organization_id,
      "submissions",
      versionId,
      `${crypto.randomUUID()}-${filename}`,
    ].join("/");
    const { error: uploadError } = await supabase.storage
      .from("course-files")
      .upload(storagePath, await submissionFile.arrayBuffer(), {
        contentType: submissionFile.type,
        upsert: false,
      });
    if (uploadError) throw uploadError;

    const { error: attachmentError } = await supabase
      .from("submission_attachments")
      .insert({
        submission_version_id: versionId,
        storage_path: storagePath,
        original_filename: submissionFile.name.slice(0, 255),
        mime_type: submissionFile.type,
        byte_size: submissionFile.size,
      });
    if (attachmentError) {
      await supabase.storage.from("course-files").remove([storagePath]);
      throw attachmentError;
    }
  }
  revalidatePath(`/assignments/${values.assignmentId}`);
}

const gradeSchema = z.object({
  submissionId: z.string().uuid(),
  score: z.coerce.number().min(0),
  feedback: z.string().trim().max(10000),
  release: z.coerce.boolean().default(false),
});

export async function returnGrade(formData: FormData) {
  const { supabase, profile } = await currentProfile();
  assertPermission(profile.role, "grade:manage");
  const values = gradeSchema.parse({
    submissionId: formData.get("submissionId"),
    score: formData.get("score"),
    feedback: formData.get("feedback"),
    release: formData.get("release") === "on",
  });
  const { error } = await supabase.rpc("return_graded_submission", {
    p_submission_id: values.submissionId,
    p_score: values.score,
    p_feedback: values.feedback,
    p_release: values.release,
  });
  if (error) throw error;
  revalidatePath("/instructor/review");
}
