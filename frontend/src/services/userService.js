import axios from "axios";

const API = "http://localhost:5000/api/users";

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