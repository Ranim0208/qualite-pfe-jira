import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import mongoose from "mongoose";

// Routes
import authRoutes from "./routes/auth.js";
import projectRoutes from "./routes/project.js";
import sprintRoutes from "./routes/sprint.js";
import userStoryRoutes from "./routes/userStories.js";
import taskRoutes from "./routes/task.js";
import meetingRoutes from "./routes/meeting.js";
import validationRoutes from "./routes/validation.js";
import reportRoutes from "./routes/reports.js";
import dashboardRoutes from "./routes/dashboard.js";
import userRoutes from "./routes/user.js";

// Middleware
import errorHandler from "./middlewares/errorHandler.js";

// Swagger
import { setupSwagger } from "./swagger.js";

dotenv.config();

const app = express();
const __dirname = path.resolve();

// ----------- CORE MIDDLEWARES -----------
app.use(cors({ origin: (process.env.CORS_ORIGIN || "http://localhost:5173,http://localhost:4173").split(",").map((o) => o.trim()) }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ----------- API ROUTES -----------
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/sprints", sprintRoutes);
app.use("/api/userStories", userStoryRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/meetings", meetingRoutes);
app.use("/api/validation", validationRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/users", userRoutes);
// ----------- STATIC FILES -----------
app.use("/generated", express.static(path.join(__dirname, "generated")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ----------- HEALTH CHECK -----------
app.get("/health", (req, res) =>
  res.json({ success: true, message: "Server healthy" })
);

// ----------- ROOT ROUTE -----------
app.get("/", (req, res) =>
  res.json({ ok: true, message: "PFE Backend API", version: "1.0.0" })
);

// ----------- SWAGGER -----------
setupSwagger(app);

// ----------- ERROR HANDLER -----------
app.use(errorHandler);

export default app;
