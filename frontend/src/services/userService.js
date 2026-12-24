import { API_BASE_URL } from "../config.js";
import axios from "axios";
const API_URL = API_BASE_URL;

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