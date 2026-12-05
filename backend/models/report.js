// models/report.js
import mongoose from "mongoose";

const reportSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Project",
    required: true,
  },
  sprint: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Sprint",
    default: null,
  },
  type: {
    type: String,
    enum: ["UPLOAD", "GENERATED"],
    default: "UPLOAD",
  },
  fileUrl: {
    type: String,
  },
  notes: {
    type: String,
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  version: {
    type: Number,
    default: 1,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export const Report = mongoose.model("Report", reportSchema);
