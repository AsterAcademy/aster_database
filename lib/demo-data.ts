import type {
  AssignmentSummary,
  CourseSummary,
  Profile,
} from "./domain";

export const demoProfile: Profile = {
  id: "00000000-0000-0000-0000-000000000101",
  firstName: "Maya",
  displayName: "Maya Rivera",
  role: "student",
  timezone: "America/New_York",
};

export const demoCourses: CourseSummary[] = [
  {
    id: "10000000-0000-0000-0000-000000000001",
    title: "Algebra Adventures",
    instructor: "Dr. Nova Fields",
    nextAssignment: "Patterns in the Night Sky",
    progressCompleted: 7,
    progressTotal: 10,
    announcements: 2,
    constellationSeed: 17,
  },
  {
    id: "10000000-0000-0000-0000-000000000002",
    title: "Storycraft Studio",
    instructor: "Ms. Lila Quill",
    nextAssignment: "Character Constellations",
    progressCompleted: 5,
    progressTotal: 8,
    announcements: 1,
    constellationSeed: 31,
  },
  {
    id: "10000000-0000-0000-0000-000000000003",
    title: "Earth & Orbit",
    instructor: "Dr. Nova Fields",
    nextAssignment: "Moon Journal",
    progressCompleted: 9,
    progressTotal: 12,
    announcements: 0,
    constellationSeed: 53,
  },
];
export const demoAssignments: AssignmentSummary[] = [
  {
    id: "20000000-0000-0000-0000-000000000001",
    title: "Patterns in the Night Sky",
    course: "Algebra Adventures",
    dueAt: "2026-07-20T20:00:00-04:00",
    state: "draft",
    pointsPossible: 20,
  },
  {
    id: "20000000-0000-0000-0000-000000000002",
    title: "Character Constellations",
    course: "Storycraft Studio",
    dueAt: "2026-07-22T20:00:00-04:00",
    state: "returned",
    pointsPossible: 25,
  },
  {
    id: "20000000-0000-0000-0000-000000000003",
    title: "Moon Journal",
    course: "Earth & Orbit",
    dueAt: "2026-07-18T20:00:00-04:00",
    state: "missing",
    pointsPossible: 15,
  },
];
