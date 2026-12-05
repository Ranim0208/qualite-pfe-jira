import StatusBadge from "./StatusBadge";
import { Pencil, Trash2, CheckCircle, CheckSquare } from "lucide-react";

export default function MeetingListCard({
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
    <div
      className="us-card mtg-list-card"
      style={{ animationDelay: `${index * 0.04}s` }}
    >
      {/* ── LEFT: date + badge ── */}
      <div className="mtg-list-title-col">
        <h3 className="us-card-title mtg-list-title">
          {new Date(meeting.date).toLocaleString()}
        </h3>
        <div>
          <StatusBadge status={displayStatus} />
        </div>
      </div>

      {/* ── CENTER: agenda + references + notes ── */}
      <div className="mtg-list-desc-col">
        {meeting.agenda && (
          <p className="us-card-desc mtg-list-agenda">
            <strong>Agenda:</strong> {meeting.agenda}
          </p>
        )}

        {/* References */}
        <div className="mtg-list-references">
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

        {/* Rejection note */}
        {displayStatus === "REJECTED" && (
          <p className="us-card-desc mtg-rejection-note">
            <b>NOTE</b>{" "}
            {meeting.validatedByUniversity?.note || "No reason given"}
          </p>
        )}

        {/* Validation note */}
        {displayStatus === "VALIDATED" &&
          meeting.validatedByUniversity?.note && (
            <p className="us-card-desc mtg-validation-note">
              <b>NOTE</b> {meeting.validatedByUniversity.note}
            </p>
          )}
      </div>

      {/* ── RIGHT: action buttons (only for PLANNED) ── */}
      <div className="mp-sprint-card-actions mtg-list-actions">
        {isPlanned && onComplete && (
          <button
            className="mp-btn mp-btn-ghost"
            title="Complete"
            onClick={(e) => {
              e.stopPropagation();
              onComplete(meeting);
            }}
          >
            <CheckCircle size={18} color="#10b981" />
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
            <Pencil size={18} />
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
            <Trash2 size={18} />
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
            <CheckSquare size={18} color="#3b82f6" />
          </button>
        )}
      </div>
    </div>
  );
}
