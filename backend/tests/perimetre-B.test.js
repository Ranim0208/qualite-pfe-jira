import { jest } from "@jest/globals";
import jwt from "jsonwebtoken";
import request from "supertest";

process.env.JWT_SECRET = process.env.JWT_SECRET || "secret-de-test";

// Les modeles sont remplaces par des doubles : aucune base MongoDB n'est necessaire.
const User = { findById: jest.fn() };
const Project = { findById: jest.fn() };
const Sprint = { findById: jest.fn() };
const UserStory = { findOne: jest.fn(), create: jest.fn() };
const JournalEvent = { create: jest.fn() };

const Report = jest.fn(function (donnees) {
  Object.assign(this, donnees, { _id: "r1", save: jest.fn() });
});
Report.findOne = jest.fn();
Report.findById = jest.fn();

jest.unstable_mockModule("../models/user.js", () => ({ default: User }));
jest.unstable_mockModule("../models/project.js", () => ({ Project }));
jest.unstable_mockModule("../models/sprint.js", () => ({ Sprint }));
jest.unstable_mockModule("../models/userStory.js", () => ({ UserStory }));
jest.unstable_mockModule("../models/JournalEvent.js", () => ({ JournalEvent }));
jest.unstable_mockModule("../models/report.js", () => ({ Report }));

const { uploadReport } = await import("../controllers/reports.js");
const { createUserStory } = await import("../controllers/userStory.js");
const { default: app } = await import("../app.js");

const reponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("Rapports : depot et numero de version", () => {
  const depot = (extra = {}) => ({
    auth: { userId: "etudiant1", role: "student" },
    params: { projectId: "p1" },
    body: { title: "Rapport final" },
    file: { path: "uploads\\reports\\file-1.pdf" },
    ...extra,
  });

  beforeEach(() => {
    Project.findById.mockResolvedValue({ student: "etudiant1" });
    Report.findOne.mockReturnValue({ sort: async () => null });
    const requete = { populate: () => requete };
    Report.findById.mockReturnValue(requete);
  });

  test("le premier depot porte la version 1", async () => {
    const res = reponse();
    await uploadReport(depot(), res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(201);
    expect(Report.mock.calls[0][0]).toMatchObject({
      version: 1,
      uploadedBy: "etudiant1",
      fileUrl: "uploads/reports/file-1.pdf",
    });
  });

  test("un nouveau depot du meme titre augmente la version", async () => {
    Report.findOne.mockReturnValue({ sort: async () => ({ version: 3 }) });
    await uploadReport(depot(), reponse(), jest.fn());
    expect(Report.mock.calls[0][0].version).toBe(4);
  });

  test("un etudiant ne peut pas deposer dans le projet d'un autre", async () => {
    Project.findById.mockResolvedValue({ student: "etudiant2" });
    const next = jest.fn();
    await uploadReport(depot(), reponse(), next);
    expect(next.mock.calls[0][0]).toMatchObject({ code: "FORBIDDEN", statusCode: 403 });
    expect(Report).not.toHaveBeenCalled();
  });

  test("un depot sans fichier est refuse", async () => {
    const next = jest.fn();
    await uploadReport(depot({ file: undefined }), reponse(), next);
    expect(next.mock.calls[0][0]).toMatchObject({ code: "VALIDATION_ERROR", statusCode: 400 });
    expect(Report).not.toHaveBeenCalled();
  });
});

describe("User stories : regles de creation", () => {
  const demande = (body) => ({ params: { sprintId: "s1" }, body });

  beforeEach(() => {
    Sprint.findById.mockResolvedValue({ _id: "s1" });
    UserStory.findOne.mockResolvedValue(null);
    UserStory.create.mockImplementation(async (donnees) => donnees);
  });

  test("le statut par defaut est To Do et les espaces sont retires", async () => {
    const res = reponse();
    await createUserStory(demande({ title: "  Connexion ", description: " Se connecter " }), res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      title: "Connexion",
      description: "Se connecter",
      status: "To Do",
      sprint: "s1",
    });
  });

  test("un statut inconnu est refuse", async () => {
    const next = jest.fn();
    await createUserStory(demande({ title: "T", description: "D", status: "Fini" }), reponse(), next);
    expect(next.mock.calls[0][0]).toMatchObject({ code: "INVALID_STATUS", statusCode: 400 });
    expect(UserStory.create).not.toHaveBeenCalled();
  });

  test("un titre deja utilise dans le sprint est refuse", async () => {
    UserStory.findOne.mockResolvedValue({ title: "Connexion" });
    const next = jest.fn();
    await createUserStory(demande({ title: "Connexion", description: "D" }), reponse(), next);
    expect(next.mock.calls[0][0]).toMatchObject({ code: "CONFLICT", statusCode: 409 });
    expect(UserStory.create).not.toHaveBeenCalled();
  });
});

describe("Integration : creer une user story par l'API", () => {
  const appel = (role) => {
    User.findById.mockResolvedValue({ _id: "u1", role });
    const jeton = jwt.sign({ userId: "u1", role }, process.env.JWT_SECRET);
    return request(app)
      .post("/api/userStories/s1")
      .set("Authorization", `Bearer ${jeton}`)
      .send({ title: "Connexion", description: "Se connecter" });
  };

  beforeEach(() => {
    Sprint.findById.mockResolvedValue({ _id: "s1" });
    UserStory.findOne.mockResolvedValue(null);
    UserStory.create.mockImplementation(async (donnees) => donnees);
  });

  test("un etudiant cree une user story : 201", async () => {
    const res = await appel("student");
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ title: "Connexion", status: "To Do", sprint: "s1" });
  });

  test("un encadrant ne peut pas creer de user story : 403", async () => {
    const res = await appel("supervisor");
    expect(res.status).toBe(403);
    expect(UserStory.create).not.toHaveBeenCalled();
  });
});