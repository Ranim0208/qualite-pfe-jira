import express from "express";
import User from "../models/user.js";
import { loggedMiddleware, permit } from "../middlewares/auth.js";

const router = express.Router();

// Liste des utilisateurs d'un role, reservee aux etudiants connectes
router.get("/role/:role", loggedMiddleware, permit(["student"]), async (req, res) => {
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