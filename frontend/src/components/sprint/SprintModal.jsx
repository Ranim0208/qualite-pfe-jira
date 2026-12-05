import { useState, useEffect } from "react";
import "../../styles/modal.css";

export default function SprintModal({ isOpen, onClose, onSave, initialData }) {
  const [form, setForm] = useState({
    name: "",
    goal: "",
    startDate: "",
    endDate: "",
  });

    useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setForm({
          ...initialData,
          startDate: initialData.startDate?.slice(0, 10),
          endDate: initialData.endDate?.slice(0, 10),
        });
      } else {
        setForm({
          name: "",
          goal: "",
          startDate: "",
          endDate: "",
        });
      }
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card">

        {/* HEADER */}
        <h2>{initialData ? "Edit Sprint" : "New Sprint"}</h2>
        <p className="modal-subtitle">
          {initialData ? "Update the sprint details below." : "Fill in the details to create a new sprint."}
        </p>

        {/* NAME */}
        <div className="modal-field">
          <label className="modal-label">Sprint Name</label>
          <input
            placeholder="e.g. Sprint 1 — Auth & Dashboard"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        {/* GOAL */}
        <div className="modal-field">
          <label className="modal-label">Goal</label>
          <textarea
            rows={3}
            placeholder="What should this sprint achieve?"
            value={form.goal}
            onChange={(e) => setForm({ ...form, goal: e.target.value })}
          />
        </div>

        {/* DATES */}
        <div className="modal-dates">
          <div className="modal-field" style={{ marginBottom: 0 }}>
            <label className="modal-label">Start Date</label>
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </div>
          <div className="modal-field" style={{ marginBottom: 0 }}>
            <label className="modal-label">End Date</label>
            <input
              type="date"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </div>
        </div>

        {/* ACTIONS */}
        <div className="modal-actions">
          <button className="btn-save" onClick={() => onSave(form)}>
            {initialData ? "Save Changes" : "Create Sprint"}
          </button>
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
        </div>

      </div>
    </div>
  );
}
