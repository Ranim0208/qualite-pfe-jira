import express from "express";
import User from "../models/user.js";

const router = express.Router();

// 🔥 GET USERS BY ROLE
router.get("/role/:role", async (req, res) => {
  try {
    const users = await User.find({ role: req.params.role }).select(
      "_id name email",
    );

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

export default router;
