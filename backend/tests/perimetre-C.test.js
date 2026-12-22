import { jest } from "@jest/globals";
import request from "supertest";

// Les modèles sont remplacés par des doubles : aucune base MongoDB n'est nécessaire.
const Task = {
  findById: jest.fn(),
  findOne: jest.fn(),
  find: jest.fn(),
  create: jest.fn(),
  findByIdAndDelete: jest.fn(),
};
const UserStory = { findById: jest.fn() };
const JournalEvent = { create: jest.fn() };

jest.unstable_mockModule("../models/task.js", () => ({ default: Task }));
jest.unstable_mockModule("../models/userStory.js", () => ({ UserStory }));
jest.unstable_mockModule("../models/JournalEvent.js", () => ({ JournalEvent }));

const { createTask, getTasksByUserStory, updateTask, getTaskHistory, deleteTask } =
  await import("../controllers/task.js");
const { default: app } = await import("../app.js");

const US = "64b7f0c2a1b2c3d4e5f60718";
const TASK = "64b7f0c2a1b2c3d4e5f60719";
const AUTRE_US = "64b7f0c2a1b2c3d4e5f6071a";

const reponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};
const requete = (role, params = {}, body = {}) => ({
  auth: { role, userId: "u1" },
  params,
  body,
});
const tache = (extra = {}) => ({
  _id: TASK,
  title: "Créer la page Login",
  description: "",
  status: "ToDo",
  validated: false,
  userStory: { toString: () => US },
  history: [],
  save: jest.fn().mockResolvedValue(undefined),
  ...extra,
});
// Simule la recherche de doublon faite par MongoDB avec une expression régulière.
const baseDeTitres = (titres) => (filtre) => {
  const t = filtre.title;
  const re = new RegExp(t.$regex, t.$options);
  const trouve = titres.find((x) => re.test(x));
  return Promise.resolve(trouve ? { title: trouve } : null);
};

beforeAll(() => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || "secret-de-test";
});
beforeEach(() => {
  jest.resetAllMocks();
});

describe("createTask", () => {
  test("refuse un rôle sans droit de création", async () => {
    const next = jest.fn();
    await createTask(requete("supervisor", { userstoryId: US }, { title: "T" }), reponse(), next);
    expect(next.mock.calls[0][0]).toMatchObject({ code: "FORBIDDEN", statusCode: 403 });
  });

  test("exige un titre", async () => {
    const next = jest.fn();
    await createTask(requete("student", { userstoryId: US }, {}), reponse(), next);
    expect(next.mock.calls[0][0]).toMatchObject({ code: "VALIDATION_ERROR", statusCode: 400 });
  });

  test("refuse une user story inconnue", async () => {
    UserStory.findById.mockResolvedValue(null);
    const next = jest.fn();
    await createTask(requete("student", { userstoryId: US }, { title: "T" }), reponse(), next);
    expect(next.mock.calls[0][0]).toMatchObject({ code: "NOT_FOUND", statusCode: 404 });
  });

  test("refuse un titre déjà utilisé dans la même user story", async () => {
    UserStory.findById.mockResolvedValue({ _id: US });
    Task.findOne.mockImplementation(baseDeTitres(["Créer la page Login"]));
    const res = reponse();
    await createTask(requete("student", { userstoryId: US }, { title: "créer la page login" }), res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(400);
    expect(Task.create).not.toHaveBeenCalled();
  });

  test("crée la tâche à l'état ToDo, non validée", async () => {
    UserStory.findById.mockResolvedValue({ _id: US });
    Task.findOne.mockResolvedValue(null);
    Task.create.mockResolvedValue({ _id: TASK });
    const res = reponse();
    await createTask(requete("student", { userstoryId: US }, { title: "T", description: "d" }), res, jest.fn());
    expect(Task.create).toHaveBeenCalledWith({
      title: "T",
      description: "d",
      userStory: US,
      status: "ToDo",
      validated: false,
    });
    expect(res.status).toHaveBeenCalledWith(201);
  });

  // Défaut B4 (docs/ishikawa-C.md) : le titre est utilisé comme expression régulière.
  // test.failing : le test réussit tant que le défaut existe. Quand C1 le corrige,
  // Jest signale l'échec : il faut alors retirer ".failing".
  test.failing("B4 : un titre « . » n'est pas un doublon d'un titre d'un caractère", async () => {
    UserStory.findById.mockResolvedValue({ _id: US });
    Task.findOne.mockImplementation(baseDeTitres(["A"]));
    Task.create.mockResolvedValue({ _id: TASK });
    const res = reponse();
    await createTask(requete("student", { userstoryId: US }, { title: "." }), res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(201);
  });

  test.failing("B4 : un titre avec une parenthèse non fermée est accepté", async () => {
    UserStory.findById.mockResolvedValue({ _id: US });
    Task.findOne.mockImplementation(baseDeTitres([]));
    Task.create.mockResolvedValue({ _id: TASK });
    const res = reponse();
    await createTask(requete("student", { userstoryId: US }, { title: "Login (v2" }), res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(201);
  });
});

describe("getTasksByUserStory", () => {
  test("renvoie les tâches de la user story demandée", async () => {
    Task.find.mockResolvedValue([{ title: "A" }]);
    const res = reponse();
    await getTasksByUserStory(requete("student", { userstoryId: US }), res, jest.fn());
    expect(Task.find).toHaveBeenCalledWith({ userStory: US });
    expect(res.json).toHaveBeenCalledWith([{ title: "A" }]);
  });

  test("transmet l'erreur de la base au gestionnaire d'erreurs", async () => {
    const erreur = new Error("base indisponible");
    Task.find.mockRejectedValue(erreur);
    const next = jest.fn();
    await getTasksByUserStory(requete("student", { userstoryId: US }), reponse(), next);
    expect(next).toHaveBeenCalledWith(erreur);
  });
});

describe("updateTask", () => {
  const params = { userstoryId: US, taskId: TASK };

  test("refuse un rôle sans droit de modification", async () => {
    const next = jest.fn();
    await updateTask(requete("company", params, { status: "Done" }), reponse(), next);
    expect(next.mock.calls[0][0]).toMatchObject({ code: "FORBIDDEN", statusCode: 403 });
  });

  test("renvoie 404 si la tâche n'existe pas", async () => {
    Task.findById.mockResolvedValue(null);
    const next = jest.fn();
    await updateTask(requete("student", params, { status: "Done" }), reponse(), next);
    expect(next.mock.calls[0][0]).toMatchObject({ code: "NOT_FOUND", statusCode: 404 });
  });

  test("refuse une tâche qui n'appartient pas à la user story de l'URL", async () => {
    Task.findById.mockResolvedValue(tache());
    const next = jest.fn();
    await updateTask(requete("student", { userstoryId: AUTRE_US, taskId: TASK }, { status: "Done" }), reponse(), next);
    expect(next.mock.calls[0][0]).toMatchObject({ code: "VALIDATION_ERROR", statusCode: 400 });
  });

  test("refuse un statut inconnu", async () => {
    Task.findById.mockResolvedValue(tache());
    const next = jest.fn();
    await updateTask(requete("student", params, { status: "Terminee" }), reponse(), next);
    expect(next.mock.calls[0][0]).toMatchObject({ code: "VALIDATION_ERROR", statusCode: 400 });
  });

  test("signale l'absence de modification sans rien enregistrer", async () => {
    const t = tache();
    Task.findById.mockResolvedValue(t);
    const res = reponse();
    await updateTask(requete("student", params, { status: "ToDo" }), res, jest.fn());
    expect(t.save).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json.mock.calls[0][0].message).toBe("Aucune modification détectée");
  });

  test("un changement de statut est enregistré, tracé dans l'historique et dans le journal", async () => {
    const t = tache();
    Task.findById.mockResolvedValue(t);
    UserStory.findById.mockReturnValue({
      populate: jest.fn().mockResolvedValue({ sprint: { project: { _id: "p1" } } }),
    });
    const res = reponse();
    await updateTask(requete("student", params, { status: "Done" }), res, jest.fn());
    expect(t.status).toBe("Done");
    expect(t.history).toHaveLength(1);
    expect(t.history[0]).toMatchObject({ oldStatus: "ToDo", newStatus: "Done", changedBy: "u1", role: "student" });
    expect(t.save).toHaveBeenCalled();
    expect(JournalEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({ project: "p1", type: "TASK_STATUS_CHANGE" })
    );
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test("un changement de titre seul est enregistré sans écrire dans le journal", async () => {
    const t = tache();
    Task.findById.mockResolvedValue(t);
    await updateTask(requete("admin", params, { title: "Nouveau titre" }), reponse(), jest.fn());
    expect(t.title).toBe("Nouveau titre");
    expect(t.save).toHaveBeenCalled();
    expect(JournalEvent.create).not.toHaveBeenCalled();
  });
});

describe("getTaskHistory", () => {
  const params = { userstoryId: US, taskId: TASK };
  const avecPopulate = (valeur) => ({ populate: jest.fn().mockResolvedValue(valeur) });

  test("renvoie l'historique de la tâche", async () => {
    Task.findById.mockReturnValue(avecPopulate(tache({ history: [{ newStatus: "Done" }] })));
    const res = reponse();
    await getTaskHistory(requete("student", params), res, jest.fn());
    expect(res.json).toHaveBeenCalledWith([{ newStatus: "Done" }]);
  });

  test("renvoie 404 si la tâche n'existe pas", async () => {
    Task.findById.mockReturnValue(avecPopulate(null));
    const next = jest.fn();
    await getTaskHistory(requete("student", params), reponse(), next);
    expect(next.mock.calls[0][0]).toMatchObject({ code: "NOT_FOUND", statusCode: 404 });
  });

  test("refuse une tâche qui n'appartient pas à la user story de l'URL", async () => {
    Task.findById.mockReturnValue(avecPopulate(tache()));
    const next = jest.fn();
    await getTaskHistory(requete("student", { userstoryId: AUTRE_US, taskId: TASK }), reponse(), next);
    expect(next.mock.calls[0][0]).toMatchObject({ statusCode: 400 });
  });
});

describe("deleteTask", () => {
  const params = { userstoryId: US, taskId: TASK };

  test("refuse un rôle sans droit de suppression", async () => {
    const res = reponse();
    await deleteTask(requete("supervisor", params), res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(403);
    expect(Task.findByIdAndDelete).not.toHaveBeenCalled();
  });

  test("renvoie 404 si la tâche n'existe pas", async () => {
    Task.findById.mockResolvedValue(null);
    const res = reponse();
    await deleteTask(requete("student", params), res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test("supprime la tâche demandée", async () => {
    Task.findById.mockResolvedValue(tache());
    Task.findByIdAndDelete.mockResolvedValue({});
    const res = reponse();
    await deleteTask(requete("student", params), res, jest.fn());
    expect(Task.findByIdAndDelete).toHaveBeenCalledWith(TASK);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  // Défaut B2 : updateTask et getTaskHistory vérifient la user story de l'URL, pas deleteTask.
  test.failing("B2 : refuse de supprimer une tâche d'une autre user story que celle de l'URL", async () => {
    Task.findById.mockResolvedValue(tache());
    const res = reponse();
    await deleteTask(requete("student", { userstoryId: AUTRE_US, taskId: TASK }), res, jest.fn());
    expect(Task.findByIdAndDelete).not.toHaveBeenCalled();
  });

  // Défaut B3 : le message d'erreur brut est renvoyé au client au lieu de passer par le gestionnaire commun.
  test.failing("B3 : une erreur de base de données passe par le gestionnaire d'erreurs commun", async () => {
    Task.findById.mockRejectedValue(new Error("détail interne de la base"));
    const res = reponse();
    const next = jest.fn();
    await deleteTask(requete("student", params), res, next);
    expect(next).toHaveBeenCalled();
  });

  // Défaut B1 : le contrôle d'appartenance au projet n'existe pas encore (à écrire avec le correctif C1).
  test.todo("B1 : un étudiant ne peut modifier ou supprimer que les tâches de son propre projet");
});

describe("API - périmètre C (Tâches), routes protégées", () => {
  const routes = [
    ["POST", `/api/tasks/${US}`],
    ["GET", `/api/tasks/${US}/tasks`],
    ["PATCH", `/api/tasks/${US}/${TASK}`],
    ["DELETE", `/api/tasks/${US}/${TASK}`],
    ["GET", `/api/tasks/${US}/${TASK}/history`],
  ];
  test.each(routes)("%s %s sans jeton renvoie 401", async (methode, chemin) => {
    const res = await request(app)[methode.toLowerCase()](chemin).send({});
    expect(res.status).toBe(401);
  });
});
