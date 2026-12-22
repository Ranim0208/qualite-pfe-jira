import request from "supertest";
import app from "../app.js";

describe("Inscription - role", () => {
  test("l'inscription avec le role admin est refusee", async () => {
    const res = await request(app).post("/api/auth/signup").send({
      name: "Pirate",
      email: "pirate@test.com",
      password: "motdepasse",
      role: "admin",
    });
    expect(res.status).toBe(400);
  });
});