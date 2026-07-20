import { describe, expect, it } from "vitest";
import {
  buildNotification,
  calculatePercentage,
  canTransitionSubmission,
  constellationProgress,
  isLate,
  normalizeFilename,
  validateFile,
} from "../lib/domain";
import { hasPermission } from "../lib/permissions";

describe("date and late-status calculations", () => {
  it("uses server-comparable timestamps and honors the late setting", () => {
    const dueAt = new Date("2026-07-20T20:00:00Z");
    expect(isLate({ submittedAt: new Date("2026-07-20T20:01:00Z"), dueAt, allowLateSubmission: true })).toBe(true);
    expect(isLate({ submittedAt: new Date("2026-07-20T19:59:00Z"), dueAt, allowLateSubmission: true })).toBe(false);
    expect(isLate({ submittedAt: new Date("2026-07-20T20:01:00Z"), dueAt, allowLateSubmission: false })).toBe(false);
  });
});
describe("role authorization helpers", () => {
  it("does not give students administrative or grading permission", () => {
    expect(hasPermission("student", "grade:manage")).toBe(false);
    expect(hasPermission("student", "organization:manage")).toBe(false);
    expect(hasPermission("instructor", "grade:manage")).toBe(true);
    expect(hasPermission("administrator", "audit:read")).toBe(true);
  });
});

describe("grade calculations", () => {
  it("returns a rounded percentage and rejects invalid totals", () => {
    expect(calculatePercentage(17, 20)).toBe(85);
    expect(calculatePercentage(2, 3)).toBe(66.7);
    expect(calculatePercentage(0, 0)).toBeNull();
  });
});

describe("submission-state transitions", () => {
  it("allows intended transitions while protecting locked work", () => {
    expect(canTransitionSubmission("draft", "submitted", "student")).toBe(true);
    expect(canTransitionSubmission("graded", "draft", "student")).toBe(false);
    expect(canTransitionSubmission("submitted", "graded", "instructor")).toBe(true);
  });
});

describe("file validation", () => {
  const options = { maxBytes: 1024, allowedMimeTypes: ["application/pdf"] };
  it("checks size, MIME type, and filename presentation", () => {
    expect(validateFile({ name: "My Report (final).pdf", type: "application/pdf", size: 500 }, options)).toEqual({
      valid: true,
      sanitizedName: "My-Report-final.pdf",
    });
    expect(validateFile({ name: "large.pdf", type: "application/pdf", size: 2048 }, options).valid).toBe(false);
    expect(normalizeFilename("../../report<script>.pdf")).toBe("....reportscript.pdf");
  });
});

describe("notification generation", () => {
  it("creates a scoped target and supportive copy", () => {
    expect(buildNotification("work_returned", { assignmentTitle: "Moon Journal", assignmentId: "abc" })).toMatchObject({
      title: "Your instructor returned this assignment",
      targetPath: "/assignments/abc",
    });
  });
});

describe("constellation progress", () => {
  it("clamps impossible values and supplies a text equivalent", () => {
    expect(constellationProgress(12, 10)).toEqual({
      completed: 10,
      total: 10,
      percent: 100,
      label: "10 of 10 assignments completed",
    });
  });
});
