import { demoAssignments, demoCourses, demoProfile } from "./demo-data";
import type {
  AssignmentSummary,
  CourseSummary,
  Profile,
} from "./domain";
import { createSupabaseServerClient, isSupabaseConfigured } from "./supabase/server";

export type PortalData = {
  profile: Profile;
  courses: CourseSummary[];
  assignments: AssignmentSummary[];
  isDemo: boolean;
};

type MembershipRow = {
  course_id: string;
  membership_role: "student" | "instructor";
  courses: {
    id: string;
    title: string;
  };
};

type AssignmentRow = {
  id: string;
  title: string;
  due_at: string;
  points_possible: number | string | null;
  courses: { title: string };
};

function subjectForCourse(title: string): CourseSummary["subject"] {
  const normalized = title.toLowerCase();
  if (normalized.includes("computer") || normalized.includes("coding")) {
    return "computer-science";
  }
  if (normalized.includes("humanit") || normalized.includes("history") || normalized.includes("literature")) {
    return "humanities";
  }
  return "math";
}

export async function getPortalData(): Promise<PortalData | null> {
  if (
    process.env.NEXT_PUBLIC_DEMO_MODE === "true" ||
    process.env.NODE_ENV === "development"
  ) {
    return {
      profile: demoProfile,
      courses: demoCourses,
      assignments: demoAssignments,
      isDemo: true,
    };
  }

  if (!isSupabaseConfigured()) return null;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profileRow, error: profileError } = await supabase
    .from("profiles")
    .select("id, first_name, display_name, role, timezone")
    .eq("id", user.id)
    .single();
  if (profileError) throw profileError;

  const { data: memberships, error: membershipError } = await supabase
    .from("course_memberships")
    .select(
      "course_id, courses(id,title), membership_role",
    )
    .eq("profile_id", user.id)
    .eq("enrollment_status", "active");
  if (membershipError) throw membershipError;

  const profile: Profile = {
    id: profileRow.id,
    firstName: profileRow.first_name,
    displayName: profileRow.display_name,
    role: profileRow.role,
    timezone: profileRow.timezone,
  };

  const membershipRows = (memberships ?? []) as unknown as MembershipRow[];
  const courses: CourseSummary[] = membershipRows.map((membership) => ({
    id: membership.courses.id,
    title: membership.courses.title,
    subject: subjectForCourse(membership.courses.title),
    courseCode:
      subjectForCourse(membership.courses.title) === "computer-science"
        ? "CS"
        : subjectForCourse(membership.courses.title) === "humanities"
          ? "HUM"
          : "MATH",
    instructor: membership.membership_role === "instructor" ? "You" : "Aster Academy",
    nextAssignment: "Open course to continue",
    progressCompleted: 0,
    progressTotal: 0,
    announcements: 0,
  }));

  const { data: assignmentRows, error: assignmentError } = await supabase
    .from("assignments")
    .select("id,title,due_at,points_possible,courses(title)")
    .eq("publication_status", "published")
    .order("due_at", { ascending: true })
    .limit(12);
  if (assignmentError) throw assignmentError;

  const typedAssignmentRows = (assignmentRows ?? []) as unknown as AssignmentRow[];
  const assignments: AssignmentSummary[] = typedAssignmentRows.map(
    (assignment) => ({
      id: assignment.id,
      title: assignment.title,
      course: assignment.courses.title,
      dueAt: assignment.due_at,
      state: "draft",
      pointsPossible: Number(assignment.points_possible ?? 0),
    }),
  );

  return { profile, courses, assignments, isDemo: false };
}
