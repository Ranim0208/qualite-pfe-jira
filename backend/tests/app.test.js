import request from "supertest";
import app from "../app.js";

beforeAll(() => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || "secret-de-test";
});

describe("API - perimetre B", () => {
  test("GET /health repond 200", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test("route protegee sans jeton renvoie 401", async () => {
    const res = await request(app).get("/api/projects");
    expect(res.status).toBe(401);
  });

  test("liste des utilisateurs par role sans jeton renvoie 401", async () => {
    const res = await request(app).get("/api/users/role/supervisor");
    expect(res.status).toBe(401);
  });

  test("login sans mot de passe est refuse", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "a@b.com" });
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
  });

  test("CORS autorise l'origine du frontend", async () => {
    const res = await request(app).get("/health").set("Origin", "http://localhost:5173");
    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });

  test("CORS refuse une origine inconnue", async () => {
    const res = await request(app).get("/health").set("Origin", "http://site-inconnu.example");
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });
});