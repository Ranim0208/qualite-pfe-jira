import swaggerJsDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "PFE Backend API",
      version: "1.0.0",
      description:
        "API Backend pour suivi PFE : auth, projets, sprints, dashboard",
    },
    servers: [{ url: "http://localhost:5000", description: "Dev server" }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        Report: {
          type: "object",
          properties: {
            _id: { type: "string" },
            title: { type: "string", example: "Rapport Sprint 1" },
            projectId: { type: "string" },
            sprintId: { type: "string", nullable: true },
            type: {
              type: "string",
              enum: ["UPLOAD_ETUDIANT", "SPRINT", "GLOBAL"],
            },
            User: {
              type: "object",
              properties: {
                id: { type: "string" },
                name: { type: "string" },
                email: { type: "string" },
                role: { type: "string" },
              },
            },
            Project: {
              type: "object",
              properties: {
                id: { type: "string" },
                title: { type: "string" },
                description: { type: "string" },
                student: { type: "string" },
              },
            },
            Sprint: {
              type: "object",
              properties: {
                id: { type: "string" },
                name: { type: "string" },
                goal: { type: "string" },
                startDate: { type: "string", format: "date" },
                endDate: { type: "string", format: "date" },
                project: { type: "string" },
              },
            },
            Dashboard: {
              type: "object",
              properties: {
                totalProjects: { type: "integer" },
                totalSprints: { type: "integer" },
                tasksDone: { type: "integer" },
                tasksPending: { type: "integer" },
              },
            },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },

  apis: ["./routes/*.js"],
};

const swaggerSpec = swaggerJsDoc(options);

export const setupSwagger = (app) => {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};
