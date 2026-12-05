import { useNavigate } from "react-router-dom";

export default function UserStoryHeader({ sprintName, stories }) {
  const navigate = useNavigate();

  const total = stories.length;
  const inProgress = stories.filter((us) => us.status === "In Progress").length;
  const done = stories.filter((us) => us.status === "Done").length;

  return (
    <>
      {/* ── BACK BUTTON ── */}
      {/*<div>
        <button className="us-back-btn" onClick={() => navigate(-1)}>
          <span className="us-back-arrow">←</span>
          {sprintName}
        </button>
      </div>*/}

      {/* ── PAGE HEADER ── */}
      <header className="mp-header">
        <div className="mp-header-left">
          <span className="mp-badge-pill">Userstories Board</span>
          <h1 className="mp-title">
            User <span className="mp-title-accent">Stories</span>
          </h1>
          <p className="mp-subtitle">{sprintName}</p>
        </div>

        <div className="mp-header-stats">
          <div className="mp-stat">
            <span className="mp-stat-num">{total}</span>
            <span className="mp-stat-lbl">Total</span>
          </div>
          <div className="mp-stat-div"></div>
          <div className="mp-stat">
            <span className="mp-stat-num">{inProgress}</span>
            <span className="mp-stat-lbl">Active</span>
          </div>
          <div className="mp-stat-div"></div>
          <div className="mp-stat">
            <span className="mp-stat-num">{done}</span>
            <span className="mp-stat-lbl">Done</span>
          </div>
        </div>
      </header>
    </>
  );
}
