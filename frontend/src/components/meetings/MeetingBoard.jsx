import MeetingCard from "./MeetingCard";
import MeetingListCard from "./MeetingListCard";
import StatusBadge from "./StatusBadge";

const COLUMNS = ["PLANNED", "COMPLETED", "VALIDATED", "REJECTED"];

export default function MeetingBoard({
  meetings,
  onEdit,
  onDelete,
  onComplete,
  onCreateFirst,
  viewMode,
  onValidate,
}) {
  if (meetings.length === 0) {
    return (
      <div className="mp-empty">
        <span className="mp-empty-icon">📅</span>
        <p>
          No meetings planned yet.
          {onCreateFirst ? " Create your first meeting to get started." : ""}
        </p>
        {onCreateFirst && (
          <button className="mp-btn mp-btn-primary" onClick={onCreateFirst}>
            + Create Meeting
          </button>
        )}
      </div>
    );
  }

  // Helper: compute the real display status of a meeting
  const getDisplayStatus = (m) => {
    if (m.validatedByUniversity?.status === "VALIDATED") return "VALIDATED";
    if (m.validatedByUniversity?.status === "REJECTED") return "REJECTED";
    return m.status; // "PLANNED" or "COMPLETED"
  };

  if (viewMode === "LIST") {
    const sortedMeetings = [...meetings].sort(
      (a, b) => new Date(b.date) - new Date(a.date),
    );
    return (
      <div className="mtg-list-view">
        {sortedMeetings.map((m, i) => (
          <MeetingListCard
            key={m._id}
            meeting={m}
            index={i}
            onEdit={onEdit}
            onDelete={onDelete}
            onComplete={onComplete}
            onValidate={onValidate}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="mtg-kanban">
      {COLUMNS.map((col) => {
        const colMeetings = meetings.filter((m) => getDisplayStatus(m) === col);

        return (
          <div key={col} className="mtg-col">
            <div className="mtg-col-header">
              <StatusBadge status={col} />
              <span className="mtg-col-count">{colMeetings.length}</span>
            </div>

            <div className="us-col-body">
              {colMeetings.length === 0 ? (
                <div className="mtg-col-empty">No meetings</div>
              ) : (
                colMeetings.map((m, i) => (
                  <MeetingCard
                    key={m._id}
                    meeting={m}
                    index={i}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onComplete={onComplete}
                    onValidate={onValidate}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
