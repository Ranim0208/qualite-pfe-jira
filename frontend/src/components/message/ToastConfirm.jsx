import { useEffect, useState } from "react";
import "../../styles/toastConfirm.css";
export default function ToastConfirm({ message, onConfirm, onCancel }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
  }, []);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`tc-backdrop ${visible ? "tc-backdrop-show" : ""}`}
        onClick={onCancel}
      />

      {/* Dialog */}
      <div className={`tc-dialog ${visible ? "tc-dialog-show" : ""}`}>
        {/* top accent bar */}
        <div className="tc-bar" />

        <div className="tc-icon">🗑️</div>

        <h3 className="tc-title">Confirm Deletion</h3>
        <p className="tc-message">{message}</p>

        <div className="tc-actions">
          <button className="tc-btn tc-btn-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button className="tc-btn tc-btn-confirm" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </>
  );
}
