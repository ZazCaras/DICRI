import { jest } from "@jest/globals";

// Correr dentro del contenedor: docker exec -it dicri-backend npm test

// Helpers para autenticación
const tokenTecnico = "Bearer tecnico-token";
const tokenCoordinador = "Bearer coordinador-token";

// "Middleware" para testing, así siempre pasa
jest.mock("../middleware/auth.middleware.js", () => ({
  authMiddleware: (req, res, next) => {
    const t = req.headers["authorization"];
    
    if (t === "Bearer tecnico-token") {
      req.user = { UsuarioId: 1, rol: "Tecnico" };
    } else if (t === "Bearer coordinador-token") {
      req.user = { UsuarioId: 2, rol: "Coordinador" };
    } else {
      return res.status(401).json({ ok: false, message: "No autenticado" });
    }
    
    next();
  },
  
  requireRole: (role) => (req, res, next) => {
    if (req.user?.rol !== role) {
      return res
        .status(403)
        .json({ ok: false, message: "No tiene permisos" });
      }
      next();
    },
}));


import request from "supertest";
import app from "../app.js"


describe("API Expedientes", () => {
  // GET /api/expedientes
  test("GET /api/expedientes debe responder 200", async () => {
    const res = await request(app)
      .get("/api/expedientes")
      .set("Authorization", tokenTecnico);

    expect(res.statusCode).toBe(200);
  });

  // GET /api/expedientes/:id
  test("GET /api/expedientes/:id debe validar parámetro entero", async () => {
    const res = await request(app)
      .get("/api/expedientes/1")
      .set("Authorization", tokenTecnico);

    expect(res.statusCode).toBe(400);
  });

  // POST /api/expedientes
  test("POST /api/expedientes debe validar numeroExpediente", async () => {
    const res = await request(app)
      .post("/api/expedientes")
      .set("Authorization", tokenTecnico)
      .send({});

    expect(res.statusCode).toBe(400);
  });

  // POST /api/expedientes/:id/indicios
  test("POST /api/expedientes/:id/indicios debe validar descripción", async () => {
    const res = await request(app)
      .post("/api/expedientes/1/indicios")
      .set("Authorization", tokenTecnico)
      .send({ color: "Rojo" });

    expect(res.statusCode).toBe(400);
  });

  // GET /api/expedientes/:id/indicios

  test("GET /api/expedientes/:id/indicios debe validar Id entero", async () => {
    const res = await request(app)
      .get("/api/expedientes/1/indicios")
      .set("Authorization", tokenTecnico);

    expect(res.statusCode).toBe(400);
  });

  // POST /api/expedientes/:id/revision
  test("POST /api/expedientes/:id/revision solo lo permite un Técnico", async () => {
    const res = await request(app)
      .post("/api/expedientes/1/revision")
      .set("Authorization", tokenCoordinador); // coordinador no permitido

    expect(res.statusCode).toBe(403);
  });

  // POST /api/expedientes/:id/aprobar
  test("POST /api/expedientes/:id/aprobar solo lo permite un Coordinador", async () => {
    const res = await request(app)
      .post("/api/expedientes/1/aprobar")
      .set("Authorization", tokenTecnico); // técnico no permitido

    expect(res.statusCode).toBe(403);
  });

  // POST /api/expedientes/:id/rechazar
  test("POST /api/expedientes/:id/rechazar debe validar justificación", async () => {
    const res = await request(app)
      .post("/api/expedientes/1/rechazar")
      .set("Authorization", tokenCoordinador)
      .send({}); // Sin justificación

    expect(res.statusCode).toBe(400);
  });

  // GET /api/expedientes/:id/historial
  test("GET /api/expedientes/:id/historial debe validar ID", async () => {
    const res = await request(app)
      .get("/api/expedientes/1/historial")
      .set("Authorization", tokenTecnico);

    expect(res.statusCode).toBe(400);
  });
});
