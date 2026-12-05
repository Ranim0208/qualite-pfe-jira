import mongoose from "mongoose";
const { Schema, model } = mongoose;

const userStorySchema = new Schema(
  {
    sprint: {
      type: Schema.Types.ObjectId,
      ref: "Sprint",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true, 
    },
    status: {
      type: String,
      default: "To Do",
    },
  },
  { timestamps: true }
);

export const UserStory = model("UserStory", userStorySchema);
