import mongoose from "mongoose";

const JournalEventSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
    },
    type: { type: String, required: true },
    payload: { type: Object, default: {} },
  },
  { timestamps: true }
);

export const JournalEvent = mongoose.model("JournalEvent", JournalEventSchema);
