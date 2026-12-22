import fs from "fs";
import request from "supertest";
import app from "../app.js";

const fichier = "uploads/reports/test-acces-public.pdf";

beforeAll(() => {
  fs.mkdirSync("uploads/reports", { recursive: true });
  fs.writeFileSync(fichier, "rapport confidentiel");
});

afterAll(() => {
  fs.unlinkSync(fichier);
});

describe("Rapports deposes", () => {
  test("un rapport n'est pas accessible par son adresse directe", async () => {
    const res = await request(app).get(`/${fichier}`);
    expect(res.status).toBe(404);
  });

  test("le telechargement d'un rapport sans jeton renvoie 401", async () => {
    const res = await request(app).get("/api/reports/download/6b14628e9fb98a2321a40102");
    expect(res.status).toBe(401);
  });
});