import { jest } from "@jest/globals";

// Modèles remplacés par des doubles : aucune base MongoDB n'est nécessaire.
const Project = { findById: jest.fn(), findOne: jest.fn(), create: jest.fn(), find: jest.fn() };
const Sprint = { findById: jest.fn(), findOne: jest.fn(), create: jest.fn(), find: jest.fn() };
const User = { findById: jest.fn() };
const UserStory = { find: jest.fn() };
const Task = { find: jest.fn() };
const Meeting = { find: jest.fn() };
const Report = { find: jest.fn() };
const JournalEvent = { find: jest.fn() };

jest.unstable_mockModule("../models/project.js", () => ({ Project }));
jest.unstable_mockModule("../models/sprint.js", () => ({ Sprint }));
jest.unstable_mockModule("../models/user.js", () => ({ default: User }));
jest.unstable_mockModule("../models/userStory.js", () => ({ UserStory }));
jest.unstable_mockModule("../models/task.js", () => ({ default: Task }));
jest.unstable_mockModule("../models/meeting.js", () => ({ Meeting }));
jest.unstable_mockModule("../models/report.js", () => ({ Report }));
jest.unstable_mockModule("../models/JournalEvent.js", () => ({ JournalEvent }));

const { createProject, deleteProject } = await import("../controllers/project.js");
const { createSprint } = await import("../controllers/sprint.js");
const { getSprintProgress } = await import("../controllers/dashboard.js");

const reponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};
const requete = (role, { params = {}, body = {}, userId = "u1" } = {}) => ({
  auth: { role, userId },
  params,
  body,
});
const id = (v) => ({ toString: () => v });
const erreur = (next) => next.mock.calls[0][0];

beforeEach(() => jest.resetAllMocks());

describe("createProject", () => {
  const body = { title: "PFE", supervisor: "s1", company: "c1" };
  const utilisateurs = (roleSuperviseur) =>
    User.findById.mockImplementation(async (x) => ({ role: x === "s1" ? roleSuperviseur : "company" }));

  test("refuse un encadrant qui n'a pas le rôle supervisor", async () => {
    utilisateurs("student");
    const next = jest.fn();
    await createProject(requete("student", { body }), reponse(), next);
    expect(erreur(next)).toMatchObject({ code: "INVALID_SUPERVISOR", statusCode: 400 });
    expect(Project.create).not.toHaveBeenCalled();
  });

  test("limite un étudiant à un seul projet", async () => {
    utilisateurs("supervisor");
    Project.findOne.mockResolvedValue({ _id: "p0" });
    const next = jest.fn();
    await createProject(requete("student", { body }), reponse(), next);
    expect(erreur(next)).toMatchObject({ code: "CONFLICT", statusCode: 409 });
    expect(Project.create).not.toHaveBeenCalled();
  });

  test("rattache le projet à l'étudiant connecté, pas à celui du corps de la requête", async () => {
    utilisateurs("supervisor");
    Project.findOne.mockResolvedValue(null);
    Project.create.mockResolvedValue({ _id: "p1" });
    const res = reponse();
    await createProject(requete("student", { body: { ...body, student: "autre" } }), res, jest.fn());
    expect(Project.create).toHaveBeenCalledWith(expect.objectContaining({ student: "u1" }));
    expect(res.status).toHaveBeenCalledWith(201);
  });
});

describe("deleteProject", () => {
  test("interdit à un autre étudiant de supprimer le projet", async () => {
    const deleteOne = jest.fn();
    Project.findById.mockResolvedValue({ student: id("proprietaire"), deleteOne });
    const next = jest.fn();
    await deleteProject(requete("student", { params: { id: "p1" } }), reponse(), next);
    expect(erreur(next)).toMatchObject({ code: "FORBIDDEN", statusCode: 403 });
    expect(deleteOne).not.toHaveBeenCalled();
  });
});

describe("createSprint", () => {
  const body = { name: " Sprint 1 ", goal: "Analyse", startDate: "2026-01-01", endDate: "2026-01-15" };
  const projet = () => Project.findById.mockResolvedValue({ student: id("u1") });

  test("refuse une date de début égale ou postérieure à la date de fin", async () => {
    projet();
    const next = jest.fn();
    await createSprint(
      requete("student", { params: { projectId: "p1" }, body: { ...body, endDate: body.startDate } }),
      reponse(),
      next,
    );
    expect(erreur(next)).toMatchObject({ code: "VALIDATION_ERROR", statusCode: 400 });
    expect(Sprint.create).not.toHaveBeenCalled();
  });

  test("nettoie le nom avant de chercher un doublon et de créer", async () => {
    projet();
    Sprint.findOne.mockResolvedValue(null);
    Sprint.create.mockResolvedValue({});
    await createSprint(requete("student", { params: { projectId: "p1" }, body }), reponse(), jest.fn());
    expect(Sprint.findOne).toHaveBeenCalledWith({ project: "p1", name: "Sprint 1" });
    expect(Sprint.create).toHaveBeenCalledWith(expect.objectContaining({ name: "Sprint 1" }));
  });
});

describe("getSprintProgress", () => {
  const sprint = { _id: "sp1", project: { _id: "p1", title: "PFE", student: id("u1") } };
  const avecTaches = (taches) => {
    Sprint.findById.mockReturnValue({ populate: jest.fn().mockResolvedValue(sprint) });
    UserStory.find.mockResolvedValue([{ _id: "us1" }]);
    Task.find.mockResolvedValue(taches);
  };

  test("calcule les compteurs et les taux d'avancement", async () => {
    avecTaches([
      { status: "Done", validated: true },
      { status: "Done", validated: false },
      { status: "InProgress", validated: false },
    ]);
    const res = reponse();
    await getSprintProgress(requete("student", { params: { sprintId: "sp1" } }), res, jest.fn());
    expect(res.json.mock.calls[0][0].progress).toMatchObject({
      totalTasks: 3,
      doneTasks: 2,
      pendingValidation: 1,
      completionRate: 67,
      validationRate: 33,
    });
  });

  test("renvoie 0 % sans tâche (pas de division par zéro)", async () => {
    avecTaches([]);
    const res = reponse();
    await getSprintProgress(requete("student", { params: { sprintId: "sp1" } }), res, jest.fn());
    expect(res.json.mock.calls[0][0].progress).toMatchObject({ completionRate: 0, validationRate: 0 });
  });
});
