import SprintCard from "../../../../components/sprint/SprintCard";

export default function TabSprints({
  sprints,
  goToSprint,
  openNewSprint,
  openEditSprint,
  askDeleteSprint,
}) {
  return (
    <div className="mp-card-animate">
      <div className="mp-sprint-header">
        <h2 className="mp-sprint-title">Sprint Board</h2>
        <button className="mp-btn mp-btn-primary" onClick={openNewSprint}>+ New Sprint</button>
      </div>

      {sprints.length === 0 ? (
        <div className="mp-empty">
          <span className="mp-empty-icon">🚀</span>
          <p>No sprints yet. Create your first sprint to get started.</p>
          <button className="mp-btn mp-btn-primary" onClick={openNewSprint}>+ Create Sprint</button>
        </div>
      ) : (
        <div className="mp-sprint-grid">
          {sprints.map((s, i) => (
            <SprintCard
              key={s._id}
              sprint={s}
              index={i}
              onClick={()   => goToSprint(s)}
              onEdit={()    => openEditSprint(s)}
              onDelete={()  => askDeleteSprint(s._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
