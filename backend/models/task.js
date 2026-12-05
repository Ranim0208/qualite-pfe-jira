import mongoose from "mongoose";
const { Schema, model } = mongoose;

const historySchema = new Schema(
  {
    oldStatus: {
      type: String,
      enum: ["ToDo", "InProgress", "Standby", "Done"],
    },
    newStatus: {
      type: String,
      enum: ["ToDo", "InProgress", "Standby", "Done"],
    },
    oldValidated: {
      type: Boolean,
    },
    newValidated: {
      type: Boolean,
    },
    changedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      enum: ["student", "company", "supervisor", "admin"],
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const taskSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    userStory: {
      type: Schema.Types.ObjectId,
      ref: "UserStory",
      required: true,
    },
    status: {
      type: String,
      enum: ["ToDo", "InProgress", "Standby", "Done"],
      default: "ToDo",
    },
    validated: {
      type: Boolean,
      value: false,
    },
    history: [historySchema],
  },
  { timestamps: true }
);

export default model("Task", taskSchema);
