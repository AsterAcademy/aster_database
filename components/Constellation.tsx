import { constellationProgress } from "@/lib/domain";

function seededPoint(seed: number, index: number, axis: "x" | "y") {
  const value = Math.sin(seed * 12.9898 + index * 78.233 + (axis === "x" ? 0 : 19.19)) * 43758.5453;
  return 12 + (value - Math.floor(value)) * 76;
}
export function Constellation({
  seed,
  completed,
  total,
  course,
}: {
  seed: number;
  completed: number;
  total: number;
  course: string;
}) {
  const progress = constellationProgress(completed, total);
  const starCount = Math.max(5, Math.min(10, total || 7));

  return (
    <div className="constellation-wrap">
      <div className="constellation" aria-hidden="true">
        {Array.from({ length: starCount }).map((_, index) => (
          <span
            className={index < completed ? "star is-lit" : "star"}
            key={index}
            style={{
              left: `${seededPoint(seed, index, "x")}%`,
              top: `${seededPoint(seed, index, "y")}%`,
            }}
          >
            ✦
          </span>
        ))}
      </div>
      <span className="sr-only">
        {progress.label} in {course}.
      </span>
    </div>
  );
}
