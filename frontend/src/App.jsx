import { BrowserRouter, Routes, Route } from "react-router-dom";
import AuthPage from "./pages/auth/AuthPage";
import StudentPage from "./pages/student/StudentPage";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import MyProjectPage from "./pages/student/myproject/MyProjectPage";
import UserStoryPage from "./pages/student/UserStoryPage";

import SupervisorPage from "./pages/supervisor/SupervisorPage";
import CompanyPage from "./pages/company/CompanyPage";
import TasksPage from "./pages/student/TasksPage";

import MeetingsPage from "./pages/student/MeetingsPage";
import SupervisorMeetingsPage from "./pages/supervisor/SupervisorMeetingsPage";
import CompanyMeetingsPage from "./pages/company/CompanyMeetingsPage";

import StudentValidationsPage from "./pages/student/StudentValidationsPage";
import CompanyValidationsPage from "./pages/company/CompanyValidationsPage";
import SupervisorValidationsPage from "./pages/supervisor/SupervisorValidationsPage";

import DashboardPage from "./pages/dashboard/Dashboardpage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AuthPage />} />
        <Route path="/student" element={<StudentPage />} />
        <Route path="/my-project" element={<MyProjectPage />} />
        <Route
          path="/sprint/:sprintId/userstories"
          element={<UserStoryPage />}
        />
        <Route path="/my-project/meetings" element={<MeetingsPage />} />
        <Route
          path="/my-project/validations"
          element={<StudentValidationsPage />}
        />

        <Route path="/supervisor" element={<SupervisorPage />} />
        <Route
          path="/supervisor/meetings"
          element={<SupervisorMeetingsPage />}
        />
        <Route
          path="/supervisor/validations"
          element={<SupervisorValidationsPage />}
        />

        <Route path="/company" element={<CompanyPage />} />
        <Route path="/company/meetings" element={<CompanyMeetingsPage />} />
        <Route
          path="/company/validations"
          element={<CompanyValidationsPage />}
        />
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/userstory/:userStoryId/tasks" element={<TasksPage />} />

        {/* ✅ NOUVEAU */}
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
