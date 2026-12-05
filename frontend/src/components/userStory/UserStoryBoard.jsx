import UserStoryCard from "./UserStoryCard";
import StatusBadge from "./StatusBadge";

const COLUMNS = ["To Do", "In Progress", "Done"];

export default function UserStoryBoard({ stories, onEdit, onDelete, onCreateFirst, onTaskClick }) {
  if (stories.length === 0) {
    return (
      <div className="mp-empty">
        <span className="mp-empty-icon">📋</span>
        <p>No user stories yet. Create your first story to get started.</p>
        <button className="mp-btn mp-btn-primary" onClick={onCreateFirst}>
          + Create Story
        </button>
      </div>
    );
  }

  return (
    <div className="us-kanban">
      {COLUMNS.map((col) => {
        const colStories = stories.filter((us) => us.status === col);
        return (
          <div key={col} className="us-col">
            <div className="us-col-header">
              <StatusBadge status={col} />
              <span className="us-col-count">{colStories.length}</span>
            </div>

            <div className="us-col-body">
              {colStories.length === 0 ? (
                <div className="us-col-empty">No stories</div>
              ) : (
                colStories.map((us, i) => (
                  <UserStoryCard
                    key={us._id ?? us.id}
                    story={us}
                    index={i}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onClick={() => onTaskClick && onTaskClick(us)}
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