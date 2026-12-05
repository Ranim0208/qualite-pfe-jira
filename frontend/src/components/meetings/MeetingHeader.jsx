export default function MeetingHeader({ projectTitle, meetings }) {
  const total = meetings.length;
  const planned = meetings.filter((m) => m.status === "PLANNED").length;

  const completed = meetings.filter(
    (m) =>
      m.status === "COMPLETED" &&
      m.validatedByUniversity?.status !== "VALIDATED" &&
      m.validatedByUniversity?.status !== "REJECTED",
  ).length;

  const rejected = meetings.filter(
    (m) => m.validatedByUniversity?.status === "REJECTED",
  ).length;

  const validated = meetings.filter(
    (m) => m.validatedByUniversity?.status === "VALIDATED",
  ).length;

  return (
    <header className="mp-header">
      <div className="mp-header-left">
        <span className="mp-badge-pill">Meetings Board</span>
        <h1 className="mp-title">
          Project <span className="mp-title-accent">Meetings</span>
        </h1>
        <p className="mp-subtitle">{projectTitle}</p>
      </div>

      <div className="mp-header-stats">
        <div className="mp-stat">
          <span className="mp-stat-num">{total}</span>
          <span className="mp-stat-lbl">Total</span>
        </div>
        <div className="mp-stat-div"></div>
        <div className="mp-stat">
          <span className="mp-stat-num">{planned}</span>
          <span className="mp-stat-lbl">Planned</span>
        </div>
        <div className="mp-stat-div"></div>
        <div className="mp-stat">
          <span className="mp-stat-num">{completed}</span>
          <span className="mp-stat-lbl">Completed</span>
        </div>
        <div className="mp-stat-div"></div>
        <div className="mp-stat">
          <span className="mp-stat-num mtg-stat-rejected">{rejected}</span>
          <span className="mp-stat-lbl">Rejected</span>
        </div>
        <div className="mp-stat-div"></div>
        <div className="mp-stat">
          <span className="mp-stat-num">{validated}</span>
          <span className="mp-stat-lbl">Validated</span>
        </div>
      </div>
    </header>
  );
}
