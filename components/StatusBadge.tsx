import type { SubmissionState } from "@/lib/domain";

const labels: Record<SubmissionState, string> = {
  draft: "Draft",
  submitted: "Submitted",
  late: "Late",
  returned: "Returned",
  graded: "Graded",
  missing: "Missing",
  excused: "Excused",
};

export function StatusBadge({ state }: { state: SubmissionState }) {
  return (
    <span className={`status status-${state}`}>
      <span aria-hidden="true">●</span> {labels[state]}
    </span>
  );
}
