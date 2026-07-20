export const ROLES = ["student", "instructor", "administrator"] as const;
export type AppRole = (typeof ROLES)[number];

export const SUBMISSION_STATES = [
  "draft",
  "submitted",
  "late",
  "returned",
  "graded",
  "missing",
  "excused",
] as const;
export type SubmissionState = (typeof SUBMISSION_STATES)[number];

export type Profile = {
  id: string;
  firstName: string;
  displayName: string;
  role: AppRole;
  timezone: string;
};

export type CourseSummary = {
  id: string;
  title: string;
  instructor: string;
  nextAssignment: string;
  progressCompleted: number;
  progressTotal: number;
  announcements: number;
  constellationSeed: number;
};

export type AssignmentSummary = {
  id: string;
  title: string;
  course: string;
  dueAt: string;
  state: SubmissionState;
  pointsPossible: number;
};

export function isLate({
  submittedAt,
  dueAt,
  allowLateSubmission,
}: {
  submittedAt: Date;
  dueAt: Date | null;
  allowLateSubmission: boolean;
}) {
  if (!dueAt) return false;
  return allowLateSubmission && submittedAt.getTime() > dueAt.getTime();
}

export function calculatePercentage(score: number, possible: number) {
  if (!Number.isFinite(score) || !Number.isFinite(possible) || possible <= 0) {
    return null;
  }
  return Math.round((score / possible) * 1000) / 10;
}

export function canTransitionSubmission(
  from: SubmissionState,
  to: SubmissionState,
  role: AppRole,
) {
  const studentTransitions: Record<SubmissionState, SubmissionState[]> = {
    draft: ["submitted", "late"],
    submitted: ["draft"],
    late: ["draft"],
    returned: ["draft"],
    graded: [],
    missing: ["submitted", "late"],
    excused: [],
  };
  const instructorTransitions: Record<SubmissionState, SubmissionState[]> = {
    draft: ["missing", "excused"],
    submitted: ["returned", "graded", "missing", "excused"],
    late: ["returned", "graded", "missing", "excused"],
    returned: ["graded"],
    graded: ["returned"],
    missing: ["returned", "excused"],
    excused: ["draft"],
  };

  if (role === "administrator") return true;
  return (role === "student" ? studentTransitions : instructorTransitions)[
    from
  ].includes(to);
}

export function constellationProgress(completed: number, total: number) {
  const safeTotal = Math.max(0, total);
  const safeCompleted = Math.min(Math.max(0, completed), safeTotal);
  return {
    completed: safeCompleted,
    total: safeTotal,
    percent: safeTotal === 0 ? 0 : Math.round((safeCompleted / safeTotal) * 100),
    label: `${safeCompleted} of ${safeTotal} assignments completed`,
  };
}

export function normalizeFilename(filename: string) {
  return filename
    .normalize("NFKD")
    .replace(/[^\w.\- ]+/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

export function validateFile(
  file: { name: string; type: string; size: number },
  options: { maxBytes: number; allowedMimeTypes: string[] },
) {
  if (file.size <= 0) return { valid: false, reason: "The file is empty." };
  if (file.size > options.maxBytes) {
    return { valid: false, reason: "The file exceeds the allowed size." };
  }
  if (!options.allowedMimeTypes.includes(file.type)) {
    return { valid: false, reason: "This file type is not allowed." };
  }
  return { valid: true, sanitizedName: normalizeFilename(file.name) };
}

export function buildNotification(
  type: "new_assignment" | "work_returned" | "grade_released" | "resubmission_requested",
  context: { assignmentTitle: string; assignmentId: string },
) {
  const copy = {
    new_assignment: {
      title: `New assignment: ${context.assignmentTitle}`,
      body: "Open the assignment to review the instructions and due date.",
    },
    work_returned: {
      title: "Your instructor returned this assignment",
      body: "Open the assignment to read private feedback.",
    },
    grade_released: {
      title: "Your grade is ready",
      body: "Open the assignment to view your released grade and feedback.",
    },
    resubmission_requested: {
      title: "Your instructor requested a resubmission",
      body: "Review the feedback before submitting a new version.",
    },
  }[type];

  return {
    type,
    ...copy,
    targetPath: `/assignments/${context.assignmentId}`,
  };
}
