import { useEffect, useState } from "react";
import { STATUS_OPTIONS } from "./StatusBadge";

const EMPTY_FORM = { title: "", description: "", status: "To Do" };

export default function UserStoryModal({ isOpen, onClose, onSave, initialData }) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || "",
        description: initialData.description || "",
        status: initialData.status || "To Do",
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = () => onSave(form);

  return (
    <div className="us-modal-overlay" onClick={onClose}>
      <div className="us-modal" onClick={(e) => e.stopPropagation()}>
        <div className="us-modal-header">
          <h3 className="us-modal-title">
            {initialData ? "Edit User Story" : "New User Story"}
          </h3>
          <button className="us-modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="mp-fields">
          <div className="mp-field">
            <label className="mp-label">Title</label>
            <input
              className="mp-input"
              placeholder="e.g. US001 – User authentication"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="mp-field">
            <label className="mp-label">Description</label>
            <textarea
              className="mp-input mp-textarea"
              rows={3}
              placeholder="As a user, I want to…"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="mp-field">
            <label className="mp-label">Status</label>
            <select
              className="mp-input mp-select"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="mp-edit-actions">
            <button className="mp-btn mp-btn-primary" onClick={handleSubmit}>
              {initialData ? "Save Changes" : "Create Story"}
            </button>
            <button className="mp-btn mp-btn-ghost" onClick={onClose}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}