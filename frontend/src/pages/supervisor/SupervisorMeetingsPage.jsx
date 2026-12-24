import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import Toast from "../../components/message/Toast";
import MeetingHeader from "../../components/meetings/MeetingHeader";
import MeetingBoard from "../../components/meetings/MeetingBoard";
import MeetingValidationModal from "../../components/meetings/MeetingValidationModal";

import {
  getProjectMeetings,
  validateMeetingContent,
} from "../../services/meetingService";
import { listSupervisorProjects } from "../../services/projectService";
import { useToast } from "../../hooks/useToast";

import "../../styles/myproject.css";
import "../../styles/meeting.css";

export default function SupervisorMeetingsPage() {
  const { toasts, addToast, removeToast, toastError } = useToast();
  const [meetings, setMeetings] = useState([]);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("KANBAN");

  const [modalOpen, setModalOpen] = useState(false);
  const [evaluatingMeeting, setEvaluatingMeeting] = useState(null);

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      window.location.href = "/";
      return;
    }
    void fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const projects = await listSupervisorProjects();
      if (projects.length > 0) {
        setProject(projects[0]);
        const res = await getProjectMeetings(projects[0]._id);
        setMeetings(res.data?.meetings || res.data || res.meetings || []);
      } else {
        addToast("No project assigned.", "error");
      }
    } catch (err) {
      toastError(err, "Failed to load meetings.");
    } finally {
      setLoading(false);
    }
  };

  const openEvaluation = (meeting) => {
    setEvaluatingMeeting(meeting);
    setModalOpen(true);
  };

  const closeEvaluation = () => {
    setModalOpen(false);
    setEvaluatingMeeting(null);
  };

  const handleValidate = async ({ status, note }) => {
    try {
      await validateMeetingContent(evaluatingMeeting._id, { status, note });
      addToast(
        `Meeting has been successfully ${status.toLowerCase()} ✓`,
        "success",
      );
      closeEvaluation();
      void fetchData();
    } catch (err) {
      toastError(err);
    }
  };

  if (loading)
    return (
      <div className="mp-loading">
        <div className="mp-spinner"></div>
        <span>Loading meetings…</span>
      </div>
    );

  return (
    <>
      <Navbar />
      <div className="mp-root">
        <div className="mp-watermark" aria-hidden="true">
          PFE APP
        </div>
        <div className="mp-orb mp-orb-1"></div>
        <div className="mp-orb mp-orb-2"></div>
        <div className="mp-grid" aria-hidden="true"></div>

        <div className="mp-wrapper">
          <MeetingHeader
            projectTitle={project?.title || "Supervised Project"}
            meetings={meetings}
          />

          <div className="mp-card-animate">
            <div className="mp-sprint-header">
              <h2 className="mp-sprint-title">Meeting Evaluation Board</h2>
            </div>

            <div className="mp-tabs" style={{ marginBottom: "1.5rem" }}>
              <button
                className={`mp-tab ${viewMode === "LIST" ? "mp-tab-active" : ""}`}
                onClick={() => setViewMode("LIST")}
              >
                ☰ List View
              </button>
              <button
                className={`mp-tab ${viewMode === "KANBAN" ? "mp-tab-active" : ""}`}
                onClick={() => setViewMode("KANBAN")}
              >
                ☷ Kanban View
              </button>
            </div>

            <MeetingBoard
              meetings={meetings}
              viewMode={viewMode}
              onValidate={openEvaluation}
            />
          </div>
        </div>

        <div className="toast-container">
          {toasts.map((t) => (
            <Toast
              key={t.id}
              message={t.message}
              type={t.type}
              onClose={() => removeToast(t.id)}
            />
          ))}
        </div>

        <MeetingValidationModal
          isOpen={modalOpen}
          meeting={evaluatingMeeting}
          onClose={closeEvaluation}
          onSave={handleValidate}
        />
      </div>
    </>
  );
}
