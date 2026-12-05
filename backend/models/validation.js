import mongoose from "mongoose";
const { Schema, model } = mongoose;

const validationSchema = new Schema(
  {
    task: { type: Schema.Types.ObjectId, ref: "Task", required: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true }, 
    meeting: { type: Schema.Types.ObjectId, ref: "Meeting", default: null }, 
    status: { type: String, enum: ["VALIDATED", "REJECTED"], required: true },
    note: { type: String, default: "" },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Validation = model("Validation", validationSchema);
