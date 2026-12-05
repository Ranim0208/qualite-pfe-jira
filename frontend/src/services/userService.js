import axios from "axios";

const API = "http://localhost:5000/api/users";

// 🔥 get users by role
export const getUsersByRole = async (role) => {
  const res = await axios.get(`${API}/role/${role}`);
  return res.data;
};
