import { jest } from "@jest/globals";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import request from "supertest";

process.env.JWT_SECRET = process.env.JWT_SECRET || "secret-de-test";

const findOne = jest.fn();
const findById = jest.fn();
const find = jest.fn();

jest.unstable_mockModule("../models/user.js", () => ({
  default: { findOne, findById, find, create: jest.fn() },
}));

const { default: app } = await import("../app.js");

const tokenFor = (userId, role) =>
  jwt.sign({ userId, role }, process.env.JWT_SECRET, { expiresIn: "1h" });

beforeEach(() => {
  findOne.mockReset();
  findById.mockReset();
  find.mockReset();
});

describe("Authentification et droits d'acces", () => {
  test("connexion reussie : renvoie un jeton valide", async () => {
    findOne.mockResolvedValue({
      _id: "u1",
      name: "Etudiant Test",
      email: "etudiant@test.com",
      role: "student",
      password: await bcrypt.hash("Secret123", 4),
    });
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "etudiant@test.com", password: "Secret123" });
    expect(res.status).toBe(200);
    expect(res.body.token.startsWith("Bearer ")).toBe(true);
    expect(res.body.user.role).toBe("student");
    const payload = jwt.verify(res.body.token.split(" ")[1], process.env.JWT_SECRET);
    expect(payload.userId).toBe("u1");
  });

  test("mauvais mot de passe : 401", async () => {
    findOne.mockResolvedValue({
      _id: "u1",
      role: "student",
      password: await bcrypt.hash("Secret123", 4),
    });
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "etudiant@test.com", password: "Mauvais999" });
    expect(res.status).toBe(401);
    expect(res.body.code).toBe("UNAUTHORIZED");
  });

  test("email inconnu : 401", async () => {
    findOne.mockResolvedValue(null);
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "inconnu@test.com", password: "Secret123" });
    expect(res.status).toBe(401);
  });

  test("jeton invalide : 401", async () => {
    const res = await request(app)
      .get("/api/projects")
      .set("Authorization", "Bearer jeton-bidon");
    expect(res.status).toBe(401);
  });

  test("role non autorise : 403", async () => {
    findById.mockResolvedValue({ _id: "u2", role: "supervisor" });
    const res = await request(app)
      .get("/api/projects")
      .set("Authorization", "Bearer " + tokenFor("u2", "supervisor"));
    expect(res.status).toBe(403);
  });

  test("etudiant connecte : accede a la liste des utilisateurs par role", async () => {
    findById.mockResolvedValue({ _id: "u1", role: "student" });
    find.mockReturnValue({
      select: jest.fn().mockResolvedValue([{ _id: "s1", name: "Superviseur", email: "s@test.com" }]),
    });
    const res = await request(app)
      .get("/api/users/role/supervisor")
      .set("Authorization", "Bearer " + tokenFor("u1", "student"));
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });
});