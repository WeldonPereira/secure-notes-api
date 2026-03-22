const request = require("supertest");
const app = require("../app");
const prisma = require("../services/prisma");

beforeAll(async () => {
  await prisma.note.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("POST /auth/register", () => {
  it("deve registrar um novo usuário com sucesso", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ email: "user@test.com", password: "Senha1234" });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("user");
    expect(res.body.user.email).toBe("user@test.com");
    expect(res.body.user).not.toHaveProperty("password");
  });

  it("deve rejeitar email já cadastrado", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ email: "user@test.com", password: "Senha1234" });

    expect(res.statusCode).toBe(409);
    expect(res.body).toHaveProperty("error");
  });

  it("deve rejeitar senha fraca", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ email: "outro@test.com", password: "123" });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("errors");
  });

  it("deve rejeitar email inválido", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ email: "nao-e-um-email", password: "Senha1234" });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("errors");
  });

  it("deve rejeitar body vazio", async () => {
    const res = await request(app).post("/auth/register").send({});

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("errors");
  });
});

describe("POST /auth/login", () => {
  it("deve fazer login com sucesso e retornar token", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ email: "user@test.com", password: "Senha1234" });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("token");
  });

  it("deve rejeitar senha errada", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ email: "user@test.com", password: "SenhaErrada1" });

    expect(res.statusCode).toBe(401);
    expect(res.body.error).toBe("Credenciais inválidas.");
  });

  it("deve rejeitar email inexistente", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ email: "naoexiste@test.com", password: "Senha1234" });

    expect(res.statusCode).toBe(401);
    expect(res.body.error).toBe("Credenciais inválidas.");
  });
});
