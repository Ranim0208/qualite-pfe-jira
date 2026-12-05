import { Project } from "../models/project.js";
import User from "../models/user.js";
import AppError from "../utils/AppError.js";

// ─────────────────────────────────────────────
// Créer un projet
// ─────────────────────────────────────────────
export const createProject = async (req, res, next) => {
  try {
    const { supervisor, company, title, description } = req.body;

    if (!supervisor || !company) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Supervisor et company sont obligatoires",
        400,
        ["supervisor", "company"],
      );
    }

    // Vérifier si le supervisor existe et a le bon rôle
    const supExists = await User.findById(supervisor);
    if (!supExists || supExists.role !== "supervisor") {
      throw new AppError(
        "INVALID_SUPERVISOR",
        "Supervisor invalide ou inexistant",
        400,
      );
    }

    // Vérifier si la company existe et a le bon rôle
    const companyExists = await User.findById(company);
    if (!companyExists || companyExists.role !== "company") {
      throw new AppError(
        "INVALID_COMPANY",
        "Utilisateur company invalide ou inexistant",
        400,
      );
    }

    // Un étudiant ne peut avoir qu'un seul projet
    const projectStudent = await Project.findOne({ student: req.auth.userId });
    if (projectStudent) {
      throw new AppError("CONFLICT", "Cet étudiant a déjà un projet", 409);
    }

    const project = await Project.create({
      title,
      description,
      student: req.auth.userId,
      supervisor,
      company,
    });

    res.status(201).json(project);
  } catch (err) {
    if (err.code === 11000) {
      return next(
        new AppError(
          "DUPLICATE",
          "Ce titre de projet existe déjà ou cet étudiant a déjà un projet",
          400,
        ),
      );
    }
    next(err);
  }
};

// ─────────────────────────────────────────────
// Lister les projets de l'étudiant connecté
// ─────────────────────────────────────────────
export const listMyProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ student: req.auth.userId }).sort(
      "-createdAt",
    );
    res.json(projects);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// Lister les projets supervisés par le superviseur connecté
// ─────────────────────────────────────────────
export const listSupervisorProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ supervisor: req.auth.userId })
      .populate("student", "name email")
      .populate("company", "name email")
      .sort("-createdAt");
    res.json(projects);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// Lister les projets de la company connectée
// ─────────────────────────────────────────────
export const listCompanyProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ company: req.auth.userId })
      .populate("student", "name email")
      .populate("supervisor", "name email")
      .sort("-createdAt");
    res.json(projects);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// Obtenir un projet par ID
// ─────────────────────────────────────────────
export const getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id).populate(
      "student",
      "name email",
    );
    if (!project) throw new AppError("NOT_FOUND", "Projet introuvable", 404);
    res.json(project);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// Mettre à jour un projet
// ─────────────────────────────────────────────
export const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError("NOT_FOUND", "Projet introuvable", 404);

    if (
      project.student.toString() !== req.auth.userId &&
      req.auth.role !== "admin"
    ) {
      throw new AppError(
        "FORBIDDEN",
        "Seul le propriétaire ou un admin peut modifier ce projet",
        403,
      );
    }

    const { title, description, supervisor, company } = req.body;

    if (title) project.title = title;
    if (description) project.description = description;

    // Vérifier le nouveau supervisor s'il change
    if (supervisor && supervisor !== project.supervisor.toString()) {
      const supExists = await User.findById(supervisor);
      if (!supExists || supExists.role !== "supervisor") {
        throw new AppError("INVALID_SUPERVISOR", "Supervisor invalide", 400);
      }
      project.supervisor = supervisor;
    }

    // Vérifier la nouvelle company si elle change
    if (company && company !== project.company.toString()) {
      const companyExists = await User.findById(company);
      if (!companyExists || companyExists.role !== "company") {
        throw new AppError(
          "INVALID_COMPANY",
          "Company invalide ou inexistante",
          400,
        );
      }
      project.company = company;
    }

    await project.save();
    res.json(project);
  } catch (err) {
    if (err.code === 11000) {
      return next(
        new AppError("DUPLICATE", "Ce titre de projet existe déjà", 400),
      );
    }
    next(err);
  }
};

// ─────────────────────────────────────────────
// Supprimer un projet
// ─────────────────────────────────────────────
export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError("NOT_FOUND", "Projet introuvable", 404);

    if (
      project.student.toString() !== req.auth.userId &&
      req.auth.role !== "admin"
    ) {
      throw new AppError(
        "FORBIDDEN",
        "Seul le propriétaire ou un admin peut supprimer ce projet",
        403,
      );
    }

    await project.deleteOne();
    res.json({ message: "Projet supprimé avec succès" });
  } catch (err) {
    next(err);
  }
};
