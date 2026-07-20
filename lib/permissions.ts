import type { AppRole } from "./domain";

export type Permission =
  | "course:read"
  | "course:manage"
  | "submission:own"
  | "submission:review"
  | "grade:own"
  | "grade:manage"
  | "organization:manage"
  | "audit:read";

const grants: Record<AppRole, Permission[]> = {
  student: ["course:read", "submission:own", "grade:own"],
  instructor: [
    "course:read",
    "course:manage",
    "submission:review",
    "grade:manage",
  ],
  administrator: [
    "course:read",
    "course:manage",
    "submission:review",
    "grade:manage",
    "organization:manage",
    "audit:read",
  ],
};

export function hasPermission(role: AppRole, permission: Permission) {
  return grants[role].includes(permission);
}
export function assertPermission(role: AppRole, permission: Permission) {
  if (!hasPermission(role, permission)) {
    throw new Error("You do not have permission to perform this action.");
  }
}
