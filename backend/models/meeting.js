import mongoose from "mongoose";
const { Schema, model } = mongoose;

const meetingSchema = new Schema(
  {
    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    plannedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    agenda: {
      type: String,
      required: true,
    },
    content: {
      type: String,
    },
    referencedUserStory: {
      type: Schema.Types.ObjectId,
      ref: "UserStory",
      default: null,
    },
    referencedTask: {
      type: Schema.Types.ObjectId,
      ref: "Task",
      default: null,
    },
    referencedReportVersion: {
      type: Schema.Types.ObjectId,
      ref: "Report",
      default: null,
    },
    validatedByUniversity: {
      by: {
        type: Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },
      date: {
        type: Date,
        default: null,
      },
      status: {
        type: String,
        enum: ["PENDING", "VALIDATED", "REJECTED"],
        default: "PENDING",
      },
      note: {
        type: String,
        default: "",
      },
    },
    status: {
      type: String,
      enum: ["PLANNED", "COMPLETED"],
      default: "PLANNED",
    },
  },
  { timestamps: true }
);

export const Meeting = model("Meeting", meetingSchema);
