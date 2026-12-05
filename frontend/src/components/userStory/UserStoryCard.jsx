import StatusBadge from "./StatusBadge";
import { Pencil, Trash2 } from "lucide-react";

export default function UserStoryCard({ story, index, onEdit, onDelete, onClick }) {
  return (
    <div 
      className="us-card" 
      style={{ animationDelay: `${index * 0.06}s`, cursor: onClick ? "pointer" : "default" }}
      onClick={onClick}
    >
      <div className="us-card-top">
        <StatusBadge status={story.status} />
        <div className="mp-sprint-card-actions">
          <button
            className="mp-btn mp-btn-ghost"
            title="Edit"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(story); // ←
            }}
          >
            <Pencil size={14} />
          </button>

          <button
            className="mp-btn mp-btn-danger"
            title="Delete"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(story._id ?? story.id); // ←
            }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <h3 className="us-card-title">{story.title}</h3>
      {story.description && <p className="us-card-desc">{story.description}</p>}
    </div>
  );
}
