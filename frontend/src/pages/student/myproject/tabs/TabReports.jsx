import { Trash2, Eye, Edit2, Save, X } from "lucide-react";
import { useState } from "react";
import { deleteReportVersion, updateReport, downloadReport } from "../../../../services/reportService";

export default function TabReports({
  reports,
  loadingReports,
  showReportDetails,
  selectedReport,
  setShowReportDetails,
  viewReportDetails,
  onReportDeleted,
  onReportUpdated,
  addToast,
}) {
  const [deleting,     setDeleting]     = useState(false);
  const [isEditing,    setIsEditing]    = useState(false);
  const [editForm,     setEditForm]     = useState({ title: "", notes: "" });
  const [updating,     setUpdating]     = useState(false);
  const [loadingFile,  setLoadingFile]  = useState(false);

  const handleDeleteReport = async (reportId, event) => {
    event.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this report?")) return;

    setDeleting(true);
    try {
      await deleteReportVersion(reportId);
      addToast("Report deleted successfully", "success");
      if (onReportDeleted) onReportDeleted();
      if (selectedReport?._id === reportId) setShowReportDetails(false);
    } catch (error) {
      addToast(error.response?.data?.message || "Failed to delete report", "error");
    } finally {
      setDeleting(false);
    }
  };

  const handleEditClick = () => {
    setEditForm({
      title: selectedReport.title || "",
      notes: selectedReport.notes || "",
    });
    setIsEditing(true);
  };

  const handleUpdateReport = async () => {
    if (!editForm.title.trim()) {
      addToast("Title is required", "error");
      return;
    }
    setUpdating(true);
    try {
      await updateReport(selectedReport._id, {
        title: editForm.title,
        notes: editForm.notes,
      });
      addToast("Report updated successfully", "success");
      setIsEditing(false);
      if (onReportUpdated) onReportUpdated();
    } catch (error) {
      addToast(error.response?.data?.message || "Failed to update report", "error");
    } finally {
      setUpdating(false);
    }
  };

  const handleViewFile = async (reportId, fileName) => {
    setLoadingFile(true);
    try {
      const response = await downloadReport(reportId);
      const blob = new Blob([response.data], {
        type: response.headers["content-type"] || "application/pdf",
      });
      const url = window.URL.createObjectURL(blob);

      if (response.headers["content-type"]?.includes("pdf") || fileName?.includes(".pdf")) {
        window.open(url, "_blank");
      } else {
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName || "document";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        addToast("Download started", "success");
      }

      setTimeout(() => window.URL.revokeObjectURL(url), 5000);
    } catch (error) {
      addToast("Error opening file", "error");
    } finally {
      setLoadingFile(false);
    }
  };

  return (
    <>
      <div className="mp-card-animate">
        <div className="mp-sprint-header">
          <h2 className="mp-sprint-title">Report Versions</h2>
          <span className="mp-badge-pill" style={{ fontSize: "11px" }}>
            {reports?.length || 0} version{(reports?.length || 0) > 1 ? "s" : ""}
          </span>
        </div>

        {loadingReports ? (
          <div className="mp-loading" style={{ padding: "40px" }}>
            <div className="mp-spinner"></div>
            <span>Loading reports...</span>
          </div>
        ) : !reports || reports.length === 0 ? (
          <div className="mp-empty">
            <span className="mp-empty-icon">📄</span>
            <p>No reports uploaded yet.</p>
            <p style={{ fontSize: "12px", marginTop: "8px", color: "var(--text-soft)" }}>
              Use the "Report" button in the navbar to upload your reports.
            </p>
          </div>
        ) : (
          <div className="mp-sprint-grid">
            {reports.map((report) => (
              <div key={report._id} className="mp-sprint-card">
                <div className="mp-sprint-card-top">
                  <h3 className="mp-sprint-name">{report.title || "Untitled"}</h3>
                  <div className="mp-sprint-card-actions">
                    <button
                      className="mp-icon-btn"
                      onClick={() => viewReportDetails(report)}
                      title="View details"
                    >
                      <Eye size={14} />
                    </button>
                    <button
                      className="mp-icon-btn mp-icon-btn-danger"
                      onClick={(e) => handleDeleteReport(report._id, e)}
                      title="Delete report"
                      disabled={deleting}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {report.notes && (
                  <p className="mp-sprint-goal" style={{ fontSize: "12px", color: "var(--text-soft)", margin: "8px 0" }}>
                    {report.notes.length > 100 ? report.notes.substring(0, 100) + "..." : report.notes}
                  </p>
                )}

                <div className="mp-sprint-dates">
                  <span>📅 {new Date(report.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" })}</span>
                </div>

                <div className="mp-progress-outer">
                  <div className="mp-progress-meta">
                    <span>👤 {report.uploadedBy?.name || "Student"}</span>
                    {report.sprint && <span>🏃 Sprint: {report.sprint.name}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Report details modal */}
      {showReportDetails && selectedReport && (
        <div className="report-modal-overlay" onClick={() => { setShowReportDetails(false); setIsEditing(false); }}>
          <div className="report-details-modal" onClick={(e) => e.stopPropagation()}>
            <div className="report-modal-header">
              <h3>
                <span className="report-modal-icon">📄</span>
                {isEditing ? "Edit Report" : "Report Details"}
              </h3>
              <button className="report-modal-close" onClick={() => { setShowReportDetails(false); setIsEditing(false); }}>
                ✕
              </button>
            </div>

            <div className="report-modal-body">
              {!isEditing ? (
                <>
                  <div className="report-detail-field">
                    <label className="report-label">Title</label>
                    <p className="report-detail-value">{selectedReport.title || "Untitled"}</p>
                  </div>

                  {selectedReport.notes && (
                    <div className="report-detail-field">
                      <label className="report-label">Notes</label>
                      <p className="report-detail-value" style={{ whiteSpace: "pre-wrap" }}>
                        {selectedReport.notes}
                      </p>
                    </div>
                  )}

                  <div className="report-detail-field">
                    <label className="report-label">Upload Date</label>
                    <p className="report-detail-value">
                      {new Date(selectedReport.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit", month: "long", year: "numeric",
                        hour: "2-digit", minute: "2-digit",
                      })}
                    </p>
                  </div>

                  <div className="report-detail-field">
                    <label className="report-label">Uploaded by</label>
                    <p className="report-detail-value">{selectedReport.uploadedBy?.name || "Student"}</p>
                  </div>

                  {selectedReport.sprint && (
                    <div className="report-detail-field">
                      <label className="report-label">Associated Sprint</label>
                      <p className="report-detail-value">{selectedReport.sprint.name}</p>
                    </div>
                  )}

                  <div className="report-detail-field">
                    <label className="report-label">File</label>
                    <div className="report-file-viewer">
                      <button
                        className="report-btn-view-file"
                        onClick={() => handleViewFile(selectedReport._id, selectedReport.fileName)}
                        disabled={loadingFile}
                      >
                        <Eye size={16} />
                        {loadingFile ? "Loading..." : "View file"}
                      </button>
                      <span className="report-file-name">{selectedReport.fileName || "File"}</span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="report-detail-field">
                    <label className="report-label">Title *</label>
                    <input
                      type="text"
                      className="report-input"
                      value={editForm.title}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      placeholder="Report title"
                    />
                  </div>

                  <div className="report-detail-field">
                    <label className="report-label">Notes</label>
                    <textarea
                      className="report-textarea"
                      value={editForm.notes}
                      onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                      rows={4}
                      placeholder="Additional notes..."
                    />
                  </div>
                </>
              )}
            </div>

            <div className="report-modal-footer">
              {!isEditing ? (
                <>
                  <button className="report-btn-cancel" onClick={() => setShowReportDetails(false)}>
                    Close
                  </button>
                  <button className="report-btn-edit" onClick={handleEditClick}>
                    <Edit2 size={14} style={{ marginRight: "6px" }} />
                    Edit
                  </button>
                  <button
                    className="report-btn-delete"
                    onClick={(e) => handleDeleteReport(selectedReport._id, e)}
                    disabled={deleting}
                  >
                    <Trash2 size={14} style={{ marginRight: "6px" }} />
                    Delete
                  </button>
                </>
              ) : (
                <>
                  <button className="report-btn-cancel" onClick={() => setIsEditing(false)}>
                    <X size={14} style={{ marginRight: "6px" }} />
                    Cancel
                  </button>
                  <button className="report-btn-save" onClick={handleUpdateReport} disabled={updating}>
                    <Save size={14} style={{ marginRight: "6px" }} />
                    {updating ? "Saving..." : "Save"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Loading file overlay */}
      {loadingFile && (
        <div className="report-modal-overlay">
          <div className="report-file-modal">
            <div className="report-modal-header">
              <h3>Loading file...</h3>
            </div>
            <div className="report-modal-body" style={{ textAlign: "center", padding: "40px" }}>
              <div className="mp-spinner"></div>
              <p style={{ marginTop: "20px" }}>Opening file...</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
