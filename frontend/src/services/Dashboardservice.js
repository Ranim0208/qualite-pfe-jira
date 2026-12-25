import { API_BASE_URL } from "../config.js";
const API = API_BASE_URL;

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const fetchDashboard = () =>
  fetch(`${API}/api/dashboard`, { headers: authHeaders() }).then((r) =>
    r.json(),
  );
