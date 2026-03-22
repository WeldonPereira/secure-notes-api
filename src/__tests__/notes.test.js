const request = require("supertest");
const app = require("../app");
const prisma = require("../services/prisma");

let token = "";
let noteId = "";

beforeAll(async () => {
  await prisma.note.deleteMany();
  await prisma.user.deleteMany();

  await request(app)
    .post("/auth/register")
    .send({ email: "notes@test.com", password: "Senha1234" });

  const res = await request(app)
    .post("/auth/login")
    .send({ email: "notes@test.com", password: "Senha1234" });

  token = res.body.token;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("POST /notes", () => {
  it("deve criar uma nota com sucesso", async () => {
    const res = await request(app)
      .post("/notes")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Nota teste", content: "Conteúdo secreto da nota" });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body.title).toBe("Nota teste");
    expect(res.body.content).toBe("Conteúdo secreto da nota");

    noteId = res.body.id;
  });

  it("deve rejeitar criação sem token", async () => {
    const res = await request(app)
      .post("/notes")
      .send({ title: "Nota", content: "Conteúdo" });

    expect(res.statusCode).toBe(401);
  });

  it("deve rejeitar nota sem conteúdo", async () => {
    const res = await request(app)
      .post("/notes")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Só título" });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("errors");
  });
});

describe("GET /notes", () => {
  it("deve listar as notas do usuário", async () => {
    const res = await request(app)
      .get("/notes")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0].content).toBe("Conteúdo secreto da nota"); // descriptografado
  });

  it("deve rejeitar listagem sem token", async () => {
    const res = await request(app).get("/notes");
    expect(res.statusCode).toBe(401);
  });
});

describe("GET /notes/:id", () => {
  it("deve buscar uma nota pelo id", async () => {
    const res = await request(app)
      .get(`/notes/${noteId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(noteId);
    expect(res.body.content).toBe("Conteúdo secreto da nota");
  });

  it("deve retornar 404 para nota inexistente", async () => {
    const res = await request(app)
      .get("/notes/id-que-nao-existe")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(404);
  });
});

describe("PUT /notes/:id", () => {
  it("deve atualizar o título da nota", async () => {
    const res = await request(app)
      .put(`/notes/${noteId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Título atualizado" });

    expect(res.statusCode).toBe(200);
    expect(res.body.title).toBe("Título atualizado");
  });

  it("deve rejeitar update sem campos", async () => {
    const res = await request(app)
      .put(`/notes/${noteId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({});

    expect(res.statusCode).toBe(400);
  });
});

describe("DELETE /notes/:id", () => {
  it("deve deletar a nota com sucesso", async () => {
    const res = await request(app)
      .delete(`/notes/${noteId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Nota deletada com sucesso.");
  });

  it("deve retornar 404 ao tentar deletar nota já deletada", async () => {
    const res = await request(app)
      .delete(`/notes/${noteId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(404);
  });
});
