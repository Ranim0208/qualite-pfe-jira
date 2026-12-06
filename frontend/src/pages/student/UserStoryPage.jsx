import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import Navbar from "../../components/Navbar";
import Toast from "../../components/message/Toast";
import ToastConfirm from "../../components/message/ToastConfirm";

import UserStoryHeader from "../../components/userStory/UserStoryHeader";
import UserStoryBoard from "../../components/userStory/UserStoryBoard";
import UserStoryModal from "../../components/userStory/UserStoryModal";
import { generateAndOpenSprintReport } from "../../utils/Reportgenerator";
import { FileText } from "lucide-react";

import {
  getUserStoriesBySprint,
  createUserStory,
  updateUserStory,
  deleteUserStory,
} from "../../services/userStoryService";

import { useToast } from "../../hooks/useToast";

import "../../styles/myproject.css";
import "../../styles/userstory.css";

export default function UserStoryPage() {
  const { sprintId } = useParams();
  const navigate = useNavigate();
  const { toasts, addToast, removeToast, toastError } = useToast();

  const [userStories, setUserStories] = useState([]);
  const [sprintName, setSprintName] = useState("Sprint");
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUS, setEditingUS] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  
  const handleSprintReport = () => {
    const sprintMeta = {
      name: sprintName,
      goal: localStorage.getItem(`sprint_goal_${sprintId}`) || "",
      startDate: localStorage.getItem(`sprint_start_${sprintId}`) || "",
      endDate: localStorage.getItem(`sprint_end_${sprintId}`) || "",
    };

    generateAndOpenSprintReport(sprintMeta, userStories);
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      window.location.href = "/";
      return;
    }
    void fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      setLoading(true);
      const res = await getUserStoriesBySprint(sprintId);
      const data = res.data ?? res;
      setUserStories(data);

      if (data[0]?.sprint?.name) {
        setSprintName(data[0].sprint.name);
      } else {
        const cached = localStorage.getItem(`sprint_name_${sprintId}`);
        if (cached) setSprintName(cached);
      }
    } catch (err) {
      toastError(err, "Failed to load user stories.");
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditingUS(null);
    setModalOpen(true);
  };

  const openEdit = (us) => {
    setEditingUS(us);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingUS(null);
  };

  const handleSave = async (form) => {
    if (!form.title.trim()) {
      addToast("The title is required.", "error");
      return;
    }

    try {
      if (editingUS) {
        await updateUserStory(editingUS._id ?? editingUS.id, form);
        addToast("User story updated ✓", "success");
      } else {
        await createUserStory(sprintId, form);
        addToast("User story created ✓", "success");
      }

      closeModal();
      void fetchStories();
    } catch (err) {
      toastError(err);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteUserStory(confirmId);
      addToast("User story deleted ✓", "success");
      setConfirmId(null);
      void fetchStories();
    } catch (err) {
      toastError(err);
    }
  };

  if (loading)
    return (
      <div className="mp-loading">
        <div className="mp-spinner"></div>
        <span>Loading user stories…</span>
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
          <UserStoryHeader
            sprintId={sprintId}
            sprintName={sprintName}
            stories={userStories}
          />

          <div className="mp-card-animate">
            <div className="mp-sprint-header">
              <h2 className="mp-sprint-title">Story Board</h2>

              {/* ✅ ACTION BUTTONS */}
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  className="mp-btn mp-btn-ghost"
                  onClick={handleSprintReport}
                >
                  <FileText size={14} /> report
                </button>

                <button
                  className="mp-btn mp-btn-primary"
                  onClick={openCreate}
                >
                  + New Story
                </button>
              </div>
            </div>

            <UserStoryBoard
              stories={userStories}
              onEdit={openEdit}
              onDelete={(id) => setConfirmId(id)}
              onCreateFirst={openCreate}
              onTaskClick={(us) => navigate(`/userstory/${us._id || us.id}/tasks`)}
            />
          </div>
        </div>

        {/* TOASTS */}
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
              message="Delete this user story permanently?"
              onConfirm={handleDelete}
              onCancel={() => setConfirmId(null)}
            />
          )}
        </div>

        {/* MODAL */}
        <UserStoryModal
          isOpen={modalOpen}
          onClose={closeModal}
          onSave={handleSave}
          initialData={editingUS}
        />
      </div>
    </>
  );
}