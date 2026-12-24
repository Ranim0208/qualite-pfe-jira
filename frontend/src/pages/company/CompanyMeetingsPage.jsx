import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import MeetingHeader from "../../components/meetings/MeetingHeader";
import MeetingBoard from "../../components/meetings/MeetingBoard";
import { getProjectMeetings } from "../../services/meetingService";
import { listCompanyProjects } from "../../services/projectService";
import "../../styles/myproject.css";
import "../../styles/meeting.css";

export default function CompanyMeetingsPage() {
  const [meetings, setMeetings] = useState([]);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("KANBAN");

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
      const projects = await listCompanyProjects();
      if (projects.length > 0) {
        setProject(projects[0]);
        const res = await getProjectMeetings(projects[0]._id);
        setMeetings(res.data?.meetings || res.data || res.meetings || []);
      }
    } catch (err) {
      console.error("Failed to load meetings.", err);
    } finally {
      setLoading(false);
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
            projectTitle={project?.title || "Company Project"}
            meetings={meetings}
          />

          <div className="mp-card-animate">
            <div className="mp-sprint-header">
              <h2 className="mp-sprint-title">Meeting Board (View Only)</h2>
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

            <MeetingBoard meetings={meetings} viewMode={viewMode} />
          </div>
        </div>
      </div>
    </>
  );
}
