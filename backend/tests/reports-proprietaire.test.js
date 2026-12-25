import { jest } from "@jest/globals";
import jwt from "jsonwebtoken";
import request from "supertest";

process.env.JWT_SECRET = process.env.JWT_SECRET || "secret-de-test";

const findUser = jest.fn();
const findReport = jest.fn();

jest.unstable_mockModule("../models/user.js", () => ({
  default: { findById: findUser },
}));
jest.unstable_mockModule("../models/report.js", () => ({
  Report: { findById: findReport },
}));

const { default: app } = await import("../app.js");

const jeton = (userId) =>
  "Bearer " + jwt.sign({ userId, role: "student" }, process.env.JWT_SECRET);

let rapport;

beforeEach(() => {
  rapport = {
    _id: "r1",
    title: "Ancien titre",
    notes: "Anciennes notes",
    uploadedBy: "proprietaire",
    project: { student: "proprietaire" },
    save: jest.fn(),
    deleteOne: jest.fn(),
  };
  findUser.mockImplementation(async (id) => ({ _id: id, role: "student" }));
  findReport.mockReturnValue({ populate: async () => rapport });
});

describe("Rapports - controle du proprietaire", () => {
  test("un autre etudiant ne peut pas modifier le rapport", async () => {
    const res = await request(app)
      .put("/api/reports/r1")
      .set("Authorization", jeton("intrus"))
      .send({ title: "Pirate" });
    expect(res.status).toBe(403);
    expect(rapport.title).toBe("Ancien titre");
    expect(rapport.save).not.toHaveBeenCalled();
  });

  test("un autre etudiant ne peut pas supprimer le rapport", async () => {
    const res = await request(app)
      .delete("/api/reports/r1")
      .set("Authorization", jeton("intrus"));
    expect(res.status).toBe(403);
    expect(rapport.deleteOne).not.toHaveBeenCalled();
  });

  test("le proprietaire modifie le titre, mais pas l'auteur du depot", async () => {
    const res = await request(app)
      .put("/api/reports/r1")
      .set("Authorization", jeton("proprietaire"))
      .send({ title: "Nouveau titre", uploadedBy: "intrus" });
    expect(res.status).toBe(200);
    expect(rapport.title).toBe("Nouveau titre");
    expect(rapport.uploadedBy).toBe("proprietaire");
    expect(rapport.save).toHaveBeenCalledTimes(1);
  });

  test("le proprietaire supprime son rapport", async () => {
    const res = await request(app)
      .delete("/api/reports/r1")
      .set("Authorization", jeton("proprietaire"));
    expect(res.status).toBe(200);
    expect(rapport.deleteOne).toHaveBeenCalledTimes(1);
  });

  test("un rapport inexistant renvoie 404", async () => {
    findReport.mockReturnValue({ populate: async () => null });
    const res = await request(app)
      .delete("/api/reports/inconnu")
      .set("Authorization", jeton("proprietaire"));
    expect(res.status).toBe(404);
  });
});