import request from "supertest";
import app from "../app.js";

beforeAll(() => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || "secret-de-test";
});

const ID = "64b7f0c2a1b2c3d4e5f60718";

const routesA = [
  ["POST", "/api/projects/"],
  ["GET", "/api/projects/"],
  ["GET", "/api/projects/supervisor"],
  ["GET", "/api/projects/company"],
  ["GET", "/api/projects/" + ID],
  ["PUT", "/api/projects/" + ID],
  ["DELETE", "/api/projects/" + ID],
  ["POST", "/api/sprints/" + ID],
  ["GET", "/api/sprints/" + ID],
  ["PUT", "/api/sprints/id/" + ID],
  ["DELETE", "/api/sprints/id/" + ID],
  ["GET", "/api/dashboard/"],
  ["GET", "/api/dashboard/journal/" + ID],
  ["GET", "/api/dashboard/progress/project/" + ID],
  ["GET", "/api/dashboard/progress/sprint/" + ID],
];

describe("API - perimetre A (Projets, Sprints, Dashboard)", () => {
  test.each(routesA)("%s %s sans jeton renvoie 401", async (methode, chemin) => {
    const res = await request(app)[methode.toLowerCase()](chemin).send({});
    expect(res.status).toBe(401);
  });

  test("jeton invalide refuse sur la liste des projets", async () => {
    const res = await request(app)
      .get("/api/projects/")
      .set("Authorization", "Bearer jeton-invalide");
    expect([401, 403]).toContain(res.status);
  });
});