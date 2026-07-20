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
    title: "Mathematics",
    subject: "math",
    courseCode: "MATH",
    instructor: "Dr. Elena Park",
    nextAssignment: "Linear Models Checkpoint",
    progressCompleted: 7,
    progressTotal: 10,
    announcements: 1,
  },
  {
    id: "10000000-0000-0000-0000-000000000002",
    title: "Computer Science",
    subject: "computer-science",
    courseCode: "CS",
    instructor: "Mr. Adrian Cole",
    nextAssignment: "Python Functions Lab",
    progressCompleted: 5,
    progressTotal: 8,
    announcements: 1,
  },
  {
    id: "10000000-0000-0000-0000-000000000003",
    title: "Humanities",
    subject: "humanities",
    courseCode: "HUM",
    instructor: "Mr. Adrian Cole",
    nextAssignment: "Primary Source Reflection",
    progressCompleted: 9,
    progressTotal: 12,
    announcements: 0,
  },
];
export const demoAssignments: AssignmentSummary[] = [
  {
    id: "20000000-0000-0000-0000-000000000001",
    title: "Linear Models Checkpoint",
    course: "Mathematics",
    dueAt: "2026-07-20T20:00:00-04:00",
    state: "draft",
    pointsPossible: 20,
  },
  {
    id: "20000000-0000-0000-0000-000000000002",
    title: "Python Functions Lab",
    course: "Computer Science",
    dueAt: "2026-07-22T20:00:00-04:00",
    state: "returned",
    pointsPossible: 25,
  },
  {
    id: "20000000-0000-0000-0000-000000000003",
    title: "Primary Source Reflection",
    course: "Humanities",
    dueAt: "2026-07-18T20:00:00-04:00",
    state: "missing",
    pointsPossible: 15,
  },
];
