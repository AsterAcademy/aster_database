"use client";

import { useState, useSyncExternalStore } from "react";
import { submitAssignment } from "@/app/actions";

const ACCEPTED_FILE_TYPES = ".pdf,.docx,.xlsx,.csv,.txt,.png,.jpg,.jpeg,.webp";

export function SubmissionWindow({
  assignmentId,
  isDemo,
  defaultText = "",
}: {
  assignmentId: string;
  isDemo: boolean;
  defaultText?: string;
}) {
  const [submitted, setSubmitted] = useState(false);
  const hydrated = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );

  return (
    <form
      className="submission-form"
      action={isDemo ? undefined : submitAssignment}
      onSubmit={
        isDemo
          ? (event) => {
              event.preventDefault();
              setSubmitted(true);
            }
          : undefined
      }
    >
      <input type="hidden" name="assignmentId" value={assignmentId} />

      <div className="submission-heading">
        <div>
          <p className="section-label">Submission</p>
          <h2>Turn in your work</h2>
        </div>
        <span className={submitted ? "submission-state submitted" : "submission-state"}>
          {submitted ? "Submitted" : "Not submitted"}
        </span>
      </div>

      {submitted ? (
        <div className="submission-confirmation" role="status">
          <span className="confirmation-stars" aria-hidden="true">✦ ✧ ✦</span>
          <strong>Work submitted. Nice landing.</strong>
          <p>Your timestamp is saved. You can return here to review the submission status.</p>
        </div>
      ) : (
        <>
          <label className="field">
            <span>Written response</span>
            <textarea
              name="textResponse"
              rows={8}
              defaultValue={defaultText}
              placeholder="Write your response here, or attach a file below."
            />
          </label>

          <div className="submission-divider"><span>and/or</span></div>

          <label className="file-picker">
            <span className="file-picker-title">Attach a file</span>
            <span>PDF, Word, spreadsheet, text, or image · 10 MB maximum</span>
            <input
              type="file"
              name="submissionFile"
              accept={ACCEPTED_FILE_TYPES}
            />
          </label>

          <label className="field">
            <span>Supporting link <small>(optional)</small></span>
            <input name="submittedUrl" type="url" placeholder="https://" />
          </label>

          <div className="submission-checklist">
            <strong>Before you submit</strong>
            <ul>
              <li>Check that your name appears on uploaded documents.</li>
              <li>Open your file once to make sure it is the correct version.</li>
              <li>Submissions are timestamped when you press “Submit work.”</li>
            </ul>
          </div>

          <button className="button primary wide" type="submit" disabled={!hydrated}>
            {hydrated ? "Submit work" : "Preparing submission…"}
          </button>
          {isDemo && (
            <p className="form-note">
              Preview mode confirms the interaction without storing student data.
            </p>
          )}
        </>
      )}
    </form>
  );
}
