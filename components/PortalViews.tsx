import Link from "next/link";
import { createCourse, returnGrade } from "@/app/actions";
import type { PortalData } from "@/lib/portal-data";
import { StatusBadge } from "./StatusBadge";
import { SubmissionWindow } from "./SubmissionWindow";
import { MagneticLink } from "./MagneticLink";
import { ObservatoryExperience } from "./ObservatoryExperience";

function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="page-header">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </header>
  );
}

function StudentDashboard({ data }: { data: PortalData }) {
  const completed = data.courses.reduce((sum, course) => sum + course.progressCompleted, 0);
  const total = data.courses.reduce((sum, course) => sum + course.progressTotal, 0);
  return (
    <>
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Tonight&apos;s flight plan · Student home</p>
          <h1>Good evening, {data.profile.firstName}.</h1>
          <p>You have one assignment due next and three active classes this term.</p>
          <div className="hero-actions">
            <MagneticLink className="button primary" href={`/assignments/${data.assignments[0]?.id}`}>
              Continue assignment
            </MagneticLink>
            <Link className="button secondary" href="/calendar">
              View calendar
            </Link>
            <Link className="observatory-text-link" href="/observatory">
              Visit the Observatory
            </Link>
          </div>
        </div>
        <div className="overall-progress">
          <span className="progress-orbit" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="orbit-number">{total ? Math.round((completed / total) * 100) : 0}%</span>
          <span>coursework complete</span>
        </div>
      </section>

      <section>
        <div className="section-heading">
          <div>
            <p className="eyebrow">Next up</p>
            <h2>Upcoming work</h2>
          </div>
          <Link href="/calendar">See full calendar →</Link>
        </div>
        <div className="assignment-list">
          {data.assignments.map((assignment) => (
            <article className="assignment-row" key={assignment.id}>
              <div className="date-tile">
                <strong>{new Date(assignment.dueAt).toLocaleDateString("en-US", { day: "numeric" })}</strong>
                <span>{new Date(assignment.dueAt).toLocaleDateString("en-US", { month: "short" })}</span>
              </div>
              <div className="assignment-copy">
                <small>{assignment.course}</small>
                <h3>{assignment.title}</h3>
                <p>
                  Due {new Date(assignment.dueAt).toLocaleString("en-US", {
                    weekday: "short",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <StatusBadge state={assignment.state} />
              <Link className="button secondary compact" href={`/assignments/${assignment.id}`}>
                Open assignment
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section>
        <div className="section-heading">
          <div>
            <p className="eyebrow">Current term</p>
            <h2>Your classes</h2>
          </div>
          <Link href="/courses">All courses →</Link>
        </div>
        <div className="course-grid">
          {data.courses.map((course) => (
            <article className={`course-card course-${course.subject}`} key={course.id}>
              <div className="course-card-header">
                <span>{course.courseCode}</span>
                <small>{course.announcements ? `${course.announcements} new` : "All caught up"}</small>
              </div>
              <div className="course-card-body">
                <h3>{course.title}</h3>
                <p>{course.instructor}</p>
                <div className="progress-line">
                  <span style={{ width: `${(course.progressCompleted / course.progressTotal) * 100}%` }} />
                </div>
                <div className="card-meta">
                  <span>{course.progressCompleted} of {course.progressTotal} complete</span>
                </div>
                <p className="next-work"><strong>Next:</strong> {course.nextAssignment}</p>
                <Link href={`/courses/${course.id}`}>Open course →</Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <aside className="observatory-invitation">
        <div>
          <p className="eyebrow">A five-minute detour</p>
          <h2>The observatory is open.</h2>
          <p>Tap three objects to uncover a small clue for each class. Your dashboard stays exactly where you left it.</p>
        </div>
        <MagneticLink className="button secondary" href="/observatory">
          Step inside
        </MagneticLink>
      </aside>
    </>
  );
}

function CourseList({ data }: { data: PortalData }) {
  return (
    <>
      <PageHeader
        eyebrow="Current term"
        title="Courses"
        description="Your three active Aster Academy classes and their current work."
      />
      <div className="course-grid">
        {data.courses.map((course) => (
          <article className={`course-card course-${course.subject}`} key={course.id}>
            <div className="course-card-header">
              <span>{course.courseCode}</span>
              <small>Current term</small>
            </div>
            <div className="course-card-body">
              <h2>{course.title}</h2>
              <p>{course.instructor}</p>
              <p>{course.progressCompleted} of {course.progressTotal} assignments completed.</p>
              <Link className="button primary compact" href={`/courses/${course.id}`}>Open course</Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function CourseDetail({ data, id }: { data: PortalData; id: string }) {
  const course = data.courses.find((item) => item.id === id) ?? data.courses[0];
  const courseAssignments = data.assignments.filter((item) => item.course === course.title);
  const unitCopy = {
    math: ["Unit 2", "Linear relationships", "Represent patterns with tables, graphs, and equations."],
    "computer-science": ["Unit 3", "Functions and testing", "Write reusable Python functions and test them against clear requirements."],
    humanities: ["Unit 2", "Reading primary sources", "Analyze perspective, context, and evidence in historical documents."],
  }[course.subject];
  return (
    <>
      <section className={`course-banner course-${course.subject}`}>
        <div>
          <p className="eyebrow">{course.courseCode} · Current term</p>
          <h1>{course.title}</h1>
          <p>{course.instructor} · Aster Academy</p>
        </div>
        <div className="course-banner-stat">
          <span className="course-orbit" aria-hidden="true"><i /><i /><i /></span>
          <strong>{course.progressCompleted}/{course.progressTotal}</strong>
          <span>assignments complete</span>
        </div>
      </section>
      <div className="tab-list" role="list" aria-label="Course sections">
        {["Overview", "Coursework", "Calendar", "People", "Grades"].map((tab) => <span key={tab}>{tab}</span>)}
      </div>
      <div className="two-column">
        <section className="surface">
          <p className="eyebrow">{unitCopy[0]}</p>
          <h2>{unitCopy[1]}</h2>
          <p>{unitCopy[2]}</p>
          {courseAssignments.map((assignment) => (
            <Link className="content-item" href={`/assignments/${assignment.id}`} key={assignment.id}>
              <span className="item-icon">A</span>
              <span><strong>{assignment.title}</strong><small>Due this week · {assignment.pointsPossible} points</small></span>
              <StatusBadge state={assignment.state} />
            </Link>
          ))}
        </section>
        <aside className="surface">
          <h2>Course progress</h2>
          <p>{course.progressCompleted} of {course.progressTotal} assignments completed.</p>
          <div className="progress-line large"><span style={{ width: `${(course.progressCompleted / course.progressTotal) * 100}%` }} /></div>
          <h3>Next deadline</h3>
          <p>{course.nextAssignment}</p>
        </aside>
      </div>
    </>
  );
}

function AssignmentDetail({ data, id }: { data: PortalData; id: string }) {
  const assignment = data.assignments.find((item) => item.id === id) ?? data.assignments[0];
  const assignmentCopy = {
    Mathematics: {
      instructions:
        "Complete the linear-model questions in the worksheet. Show how you identified the rate of change and initial value, then explain what each value means in context.",
      criteria: ["Mathematical reasoning", "Clear representation"],
      draft: "The rate of change is constant because the output increases by the same amount for each input...",
    },
    "Computer Science": {
      instructions:
        "Complete the three Python functions in the starter file. Include at least two tests for each function and a short note explaining one debugging decision.",
      criteria: ["Program correctness", "Testing and explanation"],
      draft: "",
    },
    Humanities: {
      instructions:
        "Choose one primary source from this week’s packet. Write a response that identifies the author’s perspective, uses two pieces of evidence, and explains the source’s historical context.",
      criteria: ["Use of evidence", "Historical reasoning"],
      draft: "",
    },
  }[assignment.course] ?? {
    instructions: "Complete the assigned work and review the rubric before submitting.",
    criteria: ["Understanding", "Communication"],
    draft: "",
  };
  return (
    <>
      <PageHeader eyebrow={assignment.course} title={assignment.title} description={`Due ${new Date(assignment.dueAt).toLocaleString()} · ${assignment.pointsPossible} points`} action={<StatusBadge state={assignment.state} />} />
      <div className="two-column assignment-layout">
        <section className="surface reading-surface">
          <h2>Instructions</h2>
          <p>{assignmentCopy.instructions}</p>
          <div className="callout"><strong>Submission requirements</strong><p>Submit a written response, an attached file, or both. Check the uploaded filename before turning in your work.</p></div>
          <h2>Rubric</h2>
          <div className="rubric-row"><span>{assignmentCopy.criteria[0]}</span><strong>{Math.ceil(assignment.pointsPossible / 2)} pts</strong></div>
          <div className="rubric-row"><span>{assignmentCopy.criteria[1]}</span><strong>{Math.floor(assignment.pointsPossible / 2)} pts</strong></div>
        </section>
        <aside className="surface sticky-panel">
          <SubmissionWindow
            assignmentId={assignment.id}
            isDemo={data.isDemo}
            defaultText={assignmentCopy.draft}
          />
        </aside>
      </div>
    </>
  );
}

function InstructorDashboard({ data }: { data: PortalData }) {
  return (
    <>
      <PageHeader eyebrow="Instructor home" title="Welcome back, Dr. Park." description="Your review queue has six new submissions across three courses." action={<Link className="button primary" href="/instructor/review">Open review queue</Link>} />
      <div className="metric-grid">
        {[["6", "Awaiting review"], ["2", "Due in 48 hours"], ["3", "Draft items"], ["24", "Enrolled students"]].map(([value, label]) => <article className="metric-card" key={label}><strong>{value}</strong><span>{label}</span></article>)}
      </div>
      <section className="surface">
        <div className="section-heading"><div><p className="eyebrow">Priority</p><h2>Review queue</h2></div><Link href="/instructor/review">View all →</Link></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Student</th><th>Assignment</th><th>Course</th><th>Submitted</th><th>Status</th><th><span className="sr-only">Action</span></th></tr></thead>
            <tbody>
              {[["Maya Rivera", "Linear Models Checkpoint", "Mathematics", "8:42 PM", "On time"], ["Theo Brooks", "Primary Source Reflection", "Humanities", "Yesterday", "Late"], ["Nia Patel", "Python Functions Lab", "Computer Science", "Yesterday", "On time"]].map((row) => <tr key={row[0]}>{row.map((cell) => <td key={cell}>{cell}</td>)}<td><Link href="/instructor/review">Review</Link></td></tr>)}
            </tbody>
          </table>
        </div>
      </section>
      <CourseList data={data} />
    </>
  );
}

function ReviewQueue({ data }: { data: PortalData }) {
  return (
    <>
      <PageHeader eyebrow="Instructor tools" title="Review queue" description="Move through submissions without losing your grading context." />
      <div className="review-layout">
        <aside className="review-list surface">
          <label className="field"><span>Find a student</span><input type="search" placeholder="Search submissions" /></label>
          {["Maya Rivera", "Theo Brooks", "Nia Patel", "Jordan Lee"].map((name, index) => <button className={index === 0 ? "review-person active" : "review-person"} type="button" key={name}><span className="avatar">{name.charAt(0)}</span><span><strong>{name}</strong><small>{index === 1 ? "Late" : "Submitted"} · 1 file</small></span></button>)}
        </aside>
        <section className="surface review-main">
          <div className="section-heading"><div><p className="eyebrow">Linear Models Checkpoint</p><h2>Maya Rivera</h2></div><StatusBadge state="submitted" /></div>
          <div className="submission-preview"><p>I noticed that each group grows by three. The rule is 3n + 1, so the next value should be 19.</p><div className="attachment-card">▧ pattern-observations.pdf <button type="button">Preview</button></div></div>
          <form action={data.isDemo ? undefined : returnGrade}>
            <input type="hidden" name="submissionId" value="30000000-0000-0000-0000-000000000001" />
            <div className="rubric-row"><span>Pattern reasoning</span><input aria-label="Pattern reasoning score" type="number" min="0" max="10" defaultValue="9" /></div>
            <div className="rubric-row"><span>Mathematical communication</span><input aria-label="Communication score" type="number" min="0" max="10" defaultValue="8" /></div>
            <label className="field"><span>Private feedback</span><textarea name="feedback" rows={5} defaultValue="Strong rule and clear explanation. Add one sentence showing how you checked the prediction." /></label>
            <label className="checkbox"><input type="checkbox" name="release" defaultChecked /> Release grade to student</label>
            <div className="grade-actions"><label className="score-field">Score <input name="score" type="number" defaultValue="17" min="0" max="20" /> / 20</label><button className="button primary" type="submit" disabled={data.isDemo}>Return work</button></div>
          </form>
        </section>
      </div>
    </>
  );
}

function Gradebook() {
  const students = ["Maya Rivera", "Theo Brooks", "Nia Patel", "Jordan Lee"];
  return (
    <>
      <PageHeader eyebrow="Instructor tools" title="Gradebook" description="Draft and released grades remain clearly separated." action={<button className="button secondary" type="button">Export CSV</button>} />
      <section className="surface table-wrap gradebook">
        <table>
          <thead><tr><th>Student</th><th>Linear Models<br/><small>20 pts</small></th><th>Python Lab<br/><small>25 pts</small></th><th>Source Reflection<br/><small>15 pts</small></th><th>Average</th></tr></thead>
          <tbody>{students.map((student, index) => <tr key={student}><th>{student}</th><td>{index === 1 ? <span className="status status-late">Late · 14</span> : 17 + index}</td><td>{index === 2 ? "— Missing" : 13}</td><td>{index === 3 ? "Draft 21" : 22}</td><td><strong>{84 + index * 2}%</strong></td></tr>)}</tbody>
        </table>
      </section>
    </>
  );
}

function AdminDashboard() {
  return (
    <>
      <PageHeader eyebrow="Administration" title="Aster Academy overview" description="Manage access, courses, branding, and operational safety from one place." />
      <div className="metric-grid">{[["24", "Active learners"], ["2", "Instructors"], ["3", "Active courses"], ["0", "Security alerts"]].map(([value, label]) => <article className="metric-card" key={label}><strong>{value}</strong><span>{label}</span></article>)}</div>
      <div className="two-column">
        <section className="surface"><h2>Administrative actions</h2>{[["User management", "/admin/users"], ["Course management", "/admin/courses"], ["Organization branding", "/admin/branding"], ["Audit log", "/admin/audit"]].map(([label, href]) => <Link className="admin-link" href={href} key={href}>{label}<span>→</span></Link>)}</section>
        <section className="surface"><h2>System health</h2><p className="health-row"><span><i className="health-dot" /> Database</span><strong>Operational</strong></p><p className="health-row"><span><i className="health-dot" /> Private storage</span><strong>Operational</strong></p><p className="health-row"><span><i className="health-dot" /> Email adapter</span><strong>Console mode</strong></p></section>
      </div>
    </>
  );
}

function AdminUsers() {
  return (
    <>
      <PageHeader eyebrow="Administration" title="User management" description="Role changes are verified server-side and recorded in the audit log." action={<button className="button primary" type="button">Invite user</button>} />
      <section className="surface table-wrap"><table><thead><tr><th>Name</th><th>Role</th><th>Status</th><th>Last active</th></tr></thead><tbody>{[["Maya Rivera","Student","Active","Today"],["Dr. Elena Park","Instructor","Active","Today"],["Mr. Adrian Cole","Instructor","Active","Yesterday"],["Samir Cole","Administrator","Active","Today"]].map((row)=><tr key={row[0]}>{row.map((cell)=><td key={cell}>{cell}</td>)}</tr>)}</tbody></table></section>
    </>
  );
}

function GenericView({ path, data }: { path: string; data: PortalData }) {
  if (path === "/calendar") return <><PageHeader eyebrow="Plan your week" title="Learning calendar" description="All times are shown in your profile timezone." /><section className="surface"><div className="calendar-grid">{["Mon 20","Tue 21","Wed 22","Thu 23","Fri 24"].map((day, index)=><div className="calendar-day" key={day}><strong>{day}</strong>{data.assignments[index % data.assignments.length] && <Link href={`/assignments/${data.assignments[index % data.assignments.length].id}`}>{data.assignments[index % data.assignments.length].title}</Link>}</div>)}</div></section></>;
  if (path === "/notifications") return <><PageHeader eyebrow="Updates" title="Notifications" description="Course updates and feedback that need your attention." /><section className="surface notice-list">{["New feedback on Python Functions Lab","Linear Models Checkpoint is due tomorrow","New announcement in Humanities","Your source reflection draft was saved"].map((item, index)=><article key={item}><span className={index < 2 ? "notice-dot unread" : "notice-dot"} /><div><strong>{item}</strong><p>{index === 0 ? "Mr. Cole left private feedback." : "Open the related course to learn more."}</p></div><small>{index + 1}h</small></article>)}</section></>;
  if (path === "/search") return <><PageHeader eyebrow="Search" title="Find coursework" description="Results are limited to courses and materials you can access." /><section className="surface"><label className="field search-field"><span>Search courses and coursework</span><input type="search" placeholder="Try “linear models” or “Python lab”" /></label><p className="empty-copy">Enter a course, assignment, or topic.</p></section></>;
  if (path === "/grades") return <><PageHeader eyebrow="Your progress" title="Grades and feedback" description="Only released grades are shown here." /><section className="surface">{data.assignments.map((assignment, index)=><div className="grade-row" key={assignment.id}><div><strong>{assignment.title}</strong><small>{assignment.course}</small></div><StatusBadge state={index === 1 ? "returned" : "graded"} /><strong>{17 + index} / {assignment.pointsPossible}</strong></div>)}</section></>;
  if (path === "/profile") return <><PageHeader eyebrow="Your account" title="Profile and preferences" description="Set your timezone, motion, theme, and noncritical notifications." /><section className="surface form-card"><label className="field"><span>Display name</span><input defaultValue={data.profile.displayName} /></label><label className="field"><span>Timezone</span><select defaultValue={data.profile.timezone}><option>America/New_York</option><option>America/Chicago</option><option>America/Denver</option><option>America/Los_Angeles</option></select></label><label className="checkbox"><input type="checkbox" /> Reduce interface motion</label><label className="checkbox"><input type="checkbox" defaultChecked /> Upcoming deadline notifications</label><button className="button primary" type="button">Save preferences</button></section></>;
  if (path === "/admin/branding") return <><PageHeader eyebrow="Administration" title="Organization branding" description="The official logo artwork is never modified by the application." /><section className="surface form-card"><div className="brand-missing"><span aria-hidden="true">A</span><div><strong>Official logo asset required</strong><p>Place the original SVG at public/branding/aster-academy-logo.svg and set NEXT_PUBLIC_BRAND_LOGO_PATH.</p></div></div><label className="field"><span>Organization name</span><input defaultValue="Aster Academy" /></label><label className="field"><span>Primary color</span><input defaultValue="#17324D" /></label><button className="button primary" type="button">Save branding</button></section></>;
  if (path === "/admin/audit") return <><PageHeader eyebrow="Administration" title="Audit log" description="Sensitive administrative and grading events are immutable." /><section className="surface table-wrap"><table><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Record</th></tr></thead><tbody>{[["9:42 PM","Samir Cole","course.archive","Mathematics"],["8:13 PM","Dr. Elena Park","grade.release","Linear Models / Maya"],["4:05 PM","Lila Quill","invitation.create","Humanities"]].map((row)=><tr key={row.join("-")}>{row.map(cell=><td key={cell}>{cell}</td>)}</tr>)}</tbody></table></section></>;
  return <><PageHeader eyebrow="Aster Academy" title="Page not available" description="This secured portal page is not available in the current preview." /><Link className="button primary" href="/dashboard">Return to dashboard</Link></>;
}

export function PortalView({ path, data }: { path: string; data: PortalData }) {
  if (path === "/dashboard") return data.profile.role === "student" ? <StudentDashboard data={data} /> : data.profile.role === "instructor" ? <InstructorDashboard data={data} /> : <AdminDashboard />;
  if (path === "/observatory") return <ObservatoryExperience />;
  if (path === "/courses") return <CourseList data={data} />;
  if (path.startsWith("/courses/")) return <CourseDetail data={data} id={path.split("/")[2]} />;
  if (path.startsWith("/assignments/")) return <AssignmentDetail data={data} id={path.split("/")[2]} />;
  if (path === "/instructor") return <InstructorDashboard data={data} />;
  if (path === "/instructor/review") return <ReviewQueue data={data} />;
  if (path === "/instructor/gradebook") return <Gradebook />;
  if (path === "/instructor/courses/new") return <><PageHeader eyebrow="Course setup" title="Create a course" description="Add the course details students will see in their portal." /><form className="surface form-card" action={data.isDemo ? undefined : createCourse}><label className="field"><span>Course title</span><input name="title" required /></label><label className="field"><span>Section</span><input name="section" /></label><label className="field"><span>Description</span><textarea name="description" rows={5} /></label><button className="button primary" disabled={data.isDemo} type="submit">Create course</button></form></>;
  if (path === "/admin") return <AdminDashboard />;
  if (path === "/admin/users") return <AdminUsers />;
  return <GenericView path={path} data={data} />;
}
