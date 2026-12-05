import StatusBadge from "./StatusBadge";
import { Pencil, Trash2, CheckCircle, CheckSquare } from "lucide-react";

export default function MeetingCard({
  meeting,
  index,
  onEdit,
  onDelete,
  onComplete,
  onValidate,
}) {
  const isPlanned = meeting.status === "PLANNED";
  // Compute real display status
  let displayStatus = meeting.status;
  if (meeting.validatedByUniversity?.status === "VALIDATED") {
    displayStatus = "VALIDATED";
  } else if (meeting.validatedByUniversity?.status === "REJECTED") {
    displayStatus = "REJECTED";
  }

  return (
    <div className="us-card" style={{ animationDelay: `${index * 0.06}s` }}>
      {/* ── TOP: badge + action buttons ── */}
      <div className="us-card-top">
        <StatusBadge status={displayStatus} />
        <div className="mp-sprint-card-actions">
          {isPlanned && onComplete && (
            <button
              className="mp-btn mp-btn-ghost"
              title="Complete Meeting"
              onClick={(e) => {
                e.stopPropagation();
                onComplete(meeting);
              }}
            >
              <CheckCircle size={14} color="#10b981" />
            </button>
          )}
          {isPlanned && onEdit && (
            <button
              className="mp-btn mp-btn-ghost"
              title="Edit"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(meeting);
              }}
            >
              <Pencil size={14} />
            </button>
          )}
          {isPlanned && onDelete && (
            <button
              className="mp-btn mp-btn-danger"
              title="Delete"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(meeting._id);
              }}
            >
              <Trash2 size={14} />
            </button>
          )}
          {meeting.status === "COMPLETED" && onValidate && (
            <button
              className="mp-btn mp-btn-ghost"
              title="Evaluate"
              onClick={(e) => {
                e.stopPropagation();
                onValidate(meeting);
              }}
            >
              <CheckSquare size={14} color="#3b82f6" />
            </button>
          )}
        </div>
      </div>

      {/* ── DATE ── */}
      <h3 className="us-card-title">
        {new Date(meeting.date).toLocaleString()}
      </h3>

      {/* ── AGENDA ── */}
      {meeting.agenda && <p className="us-card-desc">{meeting.agenda}</p>}

      {/* ── REFERENCES ── */}
      <div className="mtg-references">
        {meeting.referencedUserStory && (
          <span className="us-badge mtg-ref-badge mtg-badge-us">
            US: {meeting.referencedUserStory.title || "Linked"}
          </span>
        )}
        {meeting.referencedTask && (
          <span className="us-badge mtg-ref-badge mtg-badge-task">
            Task: {meeting.referencedTask.title || "Linked"}
          </span>
        )}
        {meeting.referencedReportVersion && (
          <span className="us-badge mtg-ref-badge mtg-badge-report">
            Report: {meeting.referencedReportVersion.title || "Linked"}
          </span>
        )}
      </div>

      {/* ── REJECTION NOTE ── */}
      {displayStatus === "REJECTED" && (
        <p className="us-card-desc mtg-rejection-note">
          <b>NOTE</b> {meeting.validatedByUniversity?.note || "No reason given"}
        </p>
      )}

      {/* ── VALIDATION NOTE (shown on validated cards) ── */}
      {displayStatus === "VALIDATED" && meeting.validatedByUniversity?.note && (
        <p className="us-card-desc mtg-validation-note">
          <b>NOTE</b> {meeting.validatedByUniversity.note}
        </p>
      )}

      {/* {meeting.status === "COMPLETED" && meeting.content && (
         <p className="us-card-desc mtg-report-preview">
           <b>Report:</b> {meeting.content.substring(0, 100)}...
         </p>
      )} */}
    </div>
  );
}
