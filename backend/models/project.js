import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      unique: true,
    },

    description: {
      type: String,
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // Un étudiant ne peut avoir qu'un seul projet
    },

    supervisor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      // Pas de unique: true → un superviseur peut gérer plusieurs projets
    },

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      // Pas de unique: true → une entreprise peut avoir plusieurs projets
    },
  },
  { timestamps: true },
);

export const Project = mongoose.model("Project", projectSchema);
