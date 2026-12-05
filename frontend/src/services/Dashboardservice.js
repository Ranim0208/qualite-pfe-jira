const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const fetchDashboard = () =>
  fetch(`${API}/api/dashboard`, { headers: authHeaders() }).then((r) =>
    r.json(),
  );
