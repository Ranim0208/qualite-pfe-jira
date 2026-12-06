import axios from "axios";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const API = `${API_URL}/api/users`;

const getAuthHeaders = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

// get users by role
export const getUsersByRole = async (role) => {
  const res = await axios.get(`${API}/role/${role}`, getAuthHeaders());
  return res.data;
};