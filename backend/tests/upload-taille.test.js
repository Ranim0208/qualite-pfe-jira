import fs from "fs";
import { jest } from "@jest/globals";
import jwt from "jsonwebtoken";
import request from "supertest";

process.env.JWT_SECRET = process.env.JWT_SECRET || "secret-de-test";

jest.unstable_mockModule("../models/user.js", () => ({
  default: { findById: async () => ({ _id: "u1", role: "student" }) },
}));
jest.unstable_mockModule("../models/project.js", () => ({
  Project: { findById: async () => null },
}));

const { default: app } = await import("../app.js");

const MO = 1024 * 1024;
const DOSSIER = "uploads/reports";
const fichiersAvant = fs.readdirSync(DOSSIER);

// Supprime les fichiers crees par ces tests
afterAll(() => {
  fs.readdirSync(DOSSIER)
    .filter((nom) => nom.startsWith("file-") && !fichiersAvant.includes(nom))
    .forEach((nom) => fs.unlinkSync(`${DOSSIER}/${nom}`));
});

const jeton = jwt.sign({ userId: "u1", role: "student" }, process.env.JWT_SECRET);

const deposer = (taille, type = "application/pdf") =>
  request(app)
    .post("/api/reports/upload/p1")
    .set("Authorization", `Bearer ${jeton}`)
    .field("title", "Rapport")
    .attach("file", Buffer.alloc(taille), { filename: "rapport.pdf", contentType: type });

describe("Depot d'un rapport - controle du fichier", () => {
  test("un PDF de plus de 5 Mo est refuse : 413", async () => {
    const res = await deposer(5 * MO + 1);
    expect(res.status).toBe(413);
    expect(res.body.code).toBe("FILE_TOO_LARGE");
  });

  test("un PDF de moins de 5 Mo passe le controle de taille", async () => {
    const res = await deposer(1 * MO);
    expect(res.status).toBe(404); // projet inexistant : la taille est donc acceptee
    expect(res.body.code).toBe("NOT_FOUND");
  });

  test("un fichier qui n'est pas un PDF est refuse : 400", async () => {
    const res = await deposer(10, "text/html");
    expect(res.status).toBe(400);
    expect(res.body.code).toBe("INVALID_FILE");
  });
});