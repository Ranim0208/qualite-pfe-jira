import { Pencil, Trash2 } from "lucide-react";
import SprintProgress from "./SprintProgress";
import SprintStatusBadge from "./SprintStatusBadge";

export default function SprintCard({ sprint, index, onClick, onEdit, onDelete }) {
  return (
    <div
      className="mp-sprint-card"
      style={{ animationDelay: `${index * 0.06}s` }}
      onClick={onClick}
    >
      {/* ── TOP : badge statut + actions ── */}
      <div className="mp-sprint-card-top">
        <SprintStatusBadge start={sprint.startDate} end={sprint.endDate} />

        <div className="mp-sprint-card-actions">
          <button
            className="mp-btn mp-btn-ghost"
            title="Edit"
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
          >
            <Pencil size={14} />
          </button>

          <button
            className="mp-btn mp-btn-danger"
            title="Delete"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* ── NOM + GOAL ── */}
      <h3 className="mp-sprint-name">{sprint.name}</h3>
      {sprint.goal && <p className="mp-sprint-goal">{sprint.goal}</p>}

      {/* ── BARRE DE PROGRESSION ── */}
      <SprintProgress start={sprint.startDate} end={sprint.endDate} />

      {/* ── DATES ── */}
      <div className="mp-sprint-dates">
        <span>{sprint.startDate.slice(0, 10)}</span>
        <span className="mp-sprint-arrow">→</span>
        <span>{sprint.endDate.slice(0, 10)}</span>
      </div>
    </div>
  );
}
