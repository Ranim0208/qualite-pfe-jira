export const MEETING_STATUS_CONFIG = {
  PLANNED: {
    label: "Planned",
    badge: "us-badge-todo",
  },
  COMPLETED: {
    label: "Completed",
    badge: "us-badge-progress",
  },
  VALIDATED: {
    label: "Validated",
    badge: "us-badge-done",
  },
  REJECTED: {
    label: "Rejected",
    badge: "us-badge-rejected",
  },
};

export const MEETING_STATUS_OPTIONS = ["PLANNED", "COMPLETED"];

export default function StatusBadge({ status }) {
  const cfg = MEETING_STATUS_CONFIG[status] || MEETING_STATUS_CONFIG["PLANNED"];
  return <span className={`us-badge ${cfg.badge}`}>{cfg.label}</span>;
}
