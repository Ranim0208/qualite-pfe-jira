const STATUS_CONFIG = {
  "To Do": {
    label: "To Do",
    badge: "us-badge-todo",
  },
  "In Progress": {
    label: "In Progress",
    badge: "us-badge-progress",
  },
  Done: {
    label: "Done",
    badge: "us-badge-done",
  },
};

export const STATUS_OPTIONS = Object.keys(STATUS_CONFIG);

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG["To Do"];
  return <span className={`us-badge ${cfg.badge}`}>{cfg.label}</span>;
}