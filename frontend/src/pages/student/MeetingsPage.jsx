import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import Toast from "../../components/message/Toast";
import ToastConfirm from "../../components/message/ToastConfirm";

import MeetingHeader from "../../components/meetings/MeetingHeader";
import MeetingBoard from "../../components/meetings/MeetingBoard";
import MeetingModal from "../../components/meetings/MeetingModal";

import {
  getProjectMeetings,
  createMeeting,
  updateMeeting,
  deleteMeetingByStudent,
  completeMeeting,
} from "../../services/meetingService";
import { listMyProjects } from "../../services/projectService";
import { listSprints } from "../../services/sprintService";
import { getUserStoriesBySprint } from "../../services/userStoryService";
import { listProjectReports } from "../../services/reportService";
import { useToast } from "../../hooks/useToast";

import "../../styles/myproject.css";
import "../../styles/meeting.css";

export default function MeetingsPage() {
  const { toasts, addToast, removeToast, toastError } = useToast();

  const [meetings, setMeetings] = useState([]);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState(null);
  const [isCompleting, setIsCompleting] = useState(false);
  const [confirmId, setConfirmId] = useState(null);
  const [viewMode, setViewMode] = useState("KANBAN");

  const [userStories, setUserStories] = useState([]);
  const [reports, setReports] = useState([]);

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
      const projects = await listMyProjects();
      if (projects.length > 0) {
        setProject(projects[0]);
      } else {
        addToast("No project found.", "error");
        setLoading(false);
        return;
      }

      const res = await getProjectMeetings(projects[0]._id);
      setMeetings(res.data?.meetings || res.data || res.meetings || []);

      // Fetch references
      try {
        const sprintsRes = await listSprints(projects[0]._id);
        const sprintsArr = sprintsRes || [];
        let allUS = [];
        for (const s of sprintsArr) {
          try {
            const usRes = await getUserStoriesBySprint(s._id);
            const usData = usRes.data || usRes;
            if (Array.isArray(usData)) {
              allUS = [
                ...allUS,
                ...usData.map((u) => ({ ...u, sprintName: s.name })),
              ];
            }
          } catch (e) {}
        }
        setUserStories(allUS);

        const repRes = await listProjectReports(projects[0]._id);
        setReports(repRes.data || repRes || []);
      } catch (e) {
        console.error("Error fetching references", e);
      }
    } catch (err) {
      toastError(err, "Failed to load meetings.");
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditingMeeting(null);
    setIsCompleting(false);
    setModalOpen(true);
  };

  const openEdit = (meeting) => {
    setEditingMeeting(meeting);
    setIsCompleting(false);
    setModalOpen(true);
  };

  const openComplete = (meeting) => {
    setEditingMeeting(meeting);
    setIsCompleting(true);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingMeeting(null);
    setIsCompleting(false);
  };

  const handleSave = async (form, completing) => {
    try {
      if (completing) {
        if (!form.content.trim()) {
          addToast("Report content is required.", "error");
          return;
        }
        await completeMeeting(editingMeeting._id, form.content);
        addToast("Meeting completed ✓", "success");
      } else if (editingMeeting) {
        await updateMeeting(editingMeeting._id, {
          date: form.date,
          agenda: form.agenda,
          referencedUserStory: form.referencedUserStory || null,
          referencedTask: form.referencedTask || null,
          referencedReportVersion: form.referencedReportVersion || null,
        });
        addToast("Meeting updated ✓", "success");
      } else {
        if (!form.date || !form.agenda.trim()) {
          addToast("Date and Agenda are required.", "error");
          return;
        }
        await createMeeting({
          project: project._id,
          date: form.date,
          agenda: form.agenda,
          referencedUserStory: form.referencedUserStory || null,
          referencedTask: form.referencedTask || null,
          referencedReportVersion: form.referencedReportVersion || null,
        });
        addToast("Meeting planned ✓", "success");
      }
      closeModal();
      void fetchData();
    } catch (err) {
      toastError(err); // use toastError logic
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMeetingByStudent(confirmId);
      addToast("Meeting deleted ✓", "success");
      setConfirmId(null);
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
            projectTitle={project?.title || "My Project"}
            meetings={meetings}
          />

          <div className="mp-card-animate">
            <div className="mp-sprint-header">
              <h2 className="mp-sprint-title">Meeting Board</h2>
              <button className="mp-btn mp-btn-primary" onClick={openCreate}>
                + Plan Meeting
              </button>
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
              onEdit={openEdit}
              onDelete={(id) => setConfirmId(id)}
              onComplete={openComplete}
              onCreateFirst={openCreate}
              userStories={userStories}
              reports={reports}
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
          {confirmId && (
            <ToastConfirm
              message="Delete this meeting permanently?"
              onConfirm={handleDelete}
              onCancel={() => setConfirmId(null)}
            />
          )}
        </div>

        <MeetingModal
          isOpen={modalOpen}
          onClose={closeModal}
          onSave={handleSave}
          initialData={editingMeeting}
          isCompleting={isCompleting}
          userStories={userStories}
          reports={reports}
        />
      </div>
    </>
  );
}
