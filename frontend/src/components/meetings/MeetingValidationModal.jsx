import { useState } from "react";

export default function MeetingValidationModal({
  isOpen,
  onClose,
  onSave,
  meeting,
}) {
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("VALIDATED");

  if (!isOpen || !meeting) return null;

  return (
    <div className="us-modal-overlay" onClick={onClose}>
      <div className="us-modal" onClick={(e) => e.stopPropagation()}>
        <div className="us-modal-header">
          <h3 className="us-modal-title">Evaluate Meeting</h3>
          <button className="us-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="mp-fields">
          <div className="mp-field">
            <label className="mp-label">Decision</label>
            <select
              className="mp-input mp-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="VALIDATED">Validate (Approve)</option>
              <option value="REJECTED">Reject (Require changes)</option>
            </select>
          </div>
          <div className="mp-field">
            <label className="mp-label">Note (Optional)</label>
            <textarea
              className="mp-input mp-textarea"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Provide feedback or justification..."
            />
          </div>
          <div className="mp-edit-actions">
            <button
              className="mp-btn mp-btn-primary"
              onClick={() => onSave({ status, note })}
            >
              Submit Evaluation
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
