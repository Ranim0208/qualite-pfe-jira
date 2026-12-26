import { jest } from "@jest/globals";
import request from "supertest";

// Fausses versions des modèles : aucune base de données n'est nécessaire.
const Meeting = { findById: jest.fn(), find: jest.fn() };
const Project = { findById: jest.fn() };
jest.unstable_mockModule("../models/meeting.js", () => ({ Meeting }));
jest.unstable_mockModule("../models/project.js", () => ({ Project }));

const { getMeeting, listMeetings } =
  await import("../controllers/meetingController.js");
const { default: app } = await import("../app.js");

// Imite Meeting.findById(...).populate(...)
const requeteMongo = (valeur) => {
  const q = {
    populate: () => q,
    then: (ok, ko) => Promise.resolve(valeur).then(ok, ko),
  };
  return q;
};

const appeler = async (userId, role) => {
  const res = { json: jest.fn() };
  const next = jest.fn();
  await getMeeting({ params: { id: "m1" }, auth: { userId, role } }, res, next);
  return { res, next };
};

beforeEach(() => {
  jest.resetAllMocks();
  Meeting.findById.mockReturnValue(requeteMongo({ _id: "m1", project: "p1" }));
  Project.findById.mockResolvedValue({
    student: "etu1",
    supervisor: "enc1",
    company: "ent1",
  });
});

describe("Lecture d'une réunion (V3)", () => {
  test("refuse un étudiant qui n'est pas propriétaire du projet", async () => {
    const { res, next } = await appeler("etu2", "student");
    expect(next.mock.calls[0]?.[0]).toMatchObject({ statusCode: 403 });
    expect(res.json).not.toHaveBeenCalled();
  });

  test("autorise l'étudiant propriétaire", async () => {
    const { res } = await appeler("etu1", "student");
    expect(res.json).toHaveBeenCalled();
  });

  test("autorise l'administrateur", async () => {
    const { res } = await appeler("adm1", "admin");
    expect(res.json).toHaveBeenCalled();
  });
});

describe("Routes du périmètre D sans jeton", () => {
  test("GET /api/meetings/:id répond 401", async () => {
    const r = await request(app).get("/api/meetings/64b7f0c2a1b2c3d4e5f60718");
    expect(r.status).toBe(401);
  });

  test("GET /api/validation répond 401", async () => {
    const r = await request(app).get("/api/validation");
    expect(r.status).toBe(401);
  });
});
describe("Liste des réunions d'un projet (listMeetings)", () => {
  const lister = async (userId, role) => {
    const res = { json: jest.fn() };
    const next = jest.fn();
    await listMeetings(
      { params: { projectId: "p1" }, auth: { userId, role } },
      res,
      next,
    );
    return { res, next };
  };

  beforeEach(() => {
    const q = requeteMongo([]);
    q.sort = () => q;
    Meeting.find.mockReturnValue(q);
  });

  test("refuse un étudiant d'un autre projet", async () => {
    const { res, next } = await lister("etu2", "student");
    expect(next.mock.calls[0]?.[0]).toMatchObject({ statusCode: 403 });
    expect(res.json).not.toHaveBeenCalled();
  });

  test("autorise l'encadrant du projet", async () => {
    const { res } = await lister("enc1", "supervisor");
    expect(res.json).toHaveBeenCalledWith([]);
  });
});
