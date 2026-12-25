import { jest } from "@jest/globals";

// Fausses versions des modèles (mocks) : aucune base de données n'est nécessaire.
const Task = { findById: jest.fn() };
const Validation = jest.fn();
Validation.find = jest.fn();
Validation.findById = jest.fn();
const Meeting = { findById: jest.fn() };
const JournalEvent = { create: jest.fn() };

jest.unstable_mockModule("../models/task.js", () => ({ default: Task }));
jest.unstable_mockModule("../models/validation.js", () => ({ Validation }));
jest.unstable_mockModule("../models/meeting.js", () => ({ Meeting }));
jest.unstable_mockModule("../models/JournalEvent.js", () => ({ JournalEvent }));
jest.unstable_mockModule("../models/userStory.js", () => ({ UserStory: {} }));
jest.unstable_mockModule("../models/sprint.js", () => ({ Sprint: {} }));
jest.unstable_mockModule("../models/project.js", () => ({ Project: {} }));

const { createValidation } =
  await import("../controllers/validationController.js");

// Imite une requête Mongo suivie de .populate() et .sort()
const requeteMongo = (valeur) => {
  const q = {
    populate: () => q,
    sort: () => q,
    then: (ok, ko) => Promise.resolve(valeur).then(ok, ko),
  };
  return q;
};

const tache = (status = "Done") => ({
  _id: "t1",
  title: "Tâche",
  status,
  validated: false,
  history: [],
  save: jest.fn(),
  userStory: {
    sprint: { project: { _id: "p1", supervisor: "enc1", company: "ent1" } },
  },
});

const avis = (role, status) => ({ status, author: { role } });

const appeler = async (body, userId = "enc1", role = "supervisor") => {
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  const next = jest.fn();
  await createValidation(
    { params: { taskId: "t1" }, body, auth: { userId, role } },
    res,
    next,
  );
  return { res, erreur: next.mock.calls[0]?.[0] };
};

let task;

beforeEach(() => {
  jest.resetAllMocks();
  task = tache();
  Task.findById.mockReturnValue(requeteMongo(task));
  Validation.mockImplementation(function (data) {
    Object.assign(this, data, { _id: "v1", save: jest.fn() });
  });
  Validation.findById.mockReturnValue(requeteMongo({ _id: "v1" }));
  Validation.find.mockReturnValue(
    requeteMongo([avis("supervisor", "VALIDATED")]),
  );
});

describe("Validation d'une tâche : refus", () => {
  test("refuse une tâche qui n'est pas Done", async () => {
    Task.findById.mockReturnValue(requeteMongo(tache("ToDo")));
    const { erreur } = await appeler({ status: "VALIDATED" });
    expect(erreur).toMatchObject({ statusCode: 400 });
    expect(Validation).not.toHaveBeenCalled();
  });

  test("refuse un étudiant", async () => {
    const { erreur } = await appeler(
      { status: "VALIDATED" },
      "etu1",
      "student",
    );
    expect(erreur).toMatchObject({ statusCode: 403 });
  });

  test("refuse l'encadrant d'un autre projet", async () => {
    const { erreur } = await appeler({ status: "VALIDATED" }, "enc2");
    expect(erreur).toMatchObject({ statusCode: 403 });
  });

  test("refuse une réunion introuvable", async () => {
    Meeting.findById.mockResolvedValue(null);
    const { erreur } = await appeler({ status: "VALIDATED", meeting: "m9" });
    expect(erreur).toMatchObject({ statusCode: 404 });
  });

  test("refuse un statut inconnu", async () => {
    const { erreur } = await appeler({ status: "PEUT_ETRE" });
    expect(erreur).toMatchObject({ statusCode: 400 });
  });
});

describe("Validation d'une tâche : résultat", () => {
  test("un seul avis favorable ne suffit pas", async () => {
    const { res } = await appeler({ status: "VALIDATED" });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(task.validated).toBe(false);
  });

  test("deux avis favorables valident la tâche", async () => {
    Validation.find.mockReturnValue(
      requeteMongo([
        avis("supervisor", "VALIDATED"),
        avis("company", "VALIDATED"),
      ]),
    );
    await appeler({ status: "VALIDATED" });
    expect(task.validated).toBe(true);
  });

  test("un rejet renvoie la tâche en ToDo", async () => {
    Validation.find.mockReturnValue(
      requeteMongo([avis("supervisor", "REJECTED")]),
    );
    await appeler({ status: "REJECTED" });
    expect(task.status).toBe("ToDo");
  });
});
