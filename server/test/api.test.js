/**
 * Pruebas de integración de la API (node:test, sin dependencias extra).
 * Arrancan la app en un puerto libre y hacen peticiones HTTP reales con fetch,
 * incluyendo los casos de error forzados a propósito.
 * Ejecutar:  npm test
 */
process.env.PORT ||= "3000"; // env.js exige PORT; el servidor de test usa un puerto libre aparte

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const app = require("../src/index");

let server;
let base;

before(async () => {
  server = app.listen(0); // puerto 0 = el sistema operativo elige uno libre
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}/api/v1/tasks`;
});

after(() => server.close());

/** Atajo: hace la petición y devuelve { status, body } (body = null si no hay cuerpo). */
async function call(path, { method = "GET", json, raw } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: json !== undefined || raw !== undefined ? { "Content-Type": "application/json" } : {},
    body: raw !== undefined ? raw : json !== undefined ? JSON.stringify(json) : undefined,
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

test("POST crea una tarea (201) con valores por defecto", async () => {
  const { status, body } = await call("", { method: "POST", json: { text: "  Preparar demo  " } });
  assert.equal(status, 201);
  assert.equal(body.text, "Preparar demo"); // recortada
  assert.equal(body.priority, "medium");
  assert.equal(body.completed, false);
  assert.ok(body.id && body.createdAt);
});

test("GET devuelve la lista con las tareas creadas (200)", async () => {
  const { body: nueva } = await call("", { method: "POST", json: { text: "Visible en la lista", priority: "high" } });
  const { status, body } = await call("");
  assert.equal(status, 200);
  assert.ok(body.some((t) => t.id === nueva.id));
});

test("POST sin título -> 400", async () => {
  for (const json of [{}, { text: "" }, { text: "   " }, { text: 42 }, { text: "x".repeat(121) }]) {
    const { status, body } = await call("", { method: "POST", json });
    assert.equal(status, 400, JSON.stringify(json));
    assert.ok(body.error);
  }
});

test("POST con prioridad inválida -> 400", async () => {
  const { status } = await call("", { method: "POST", json: { text: "Hola", priority: "extrema" } });
  assert.equal(status, 400);
});

test("POST sin cuerpo o con JSON roto -> 400 (no 500)", async () => {
  assert.equal((await call("", { method: "POST" })).status, 400);
  assert.equal((await call("", { method: "POST", raw: "{ esto no es json" })).status, 400);
});

test("PATCH modifica solo los campos enviados (200)", async () => {
  const { body: t } = await call("", { method: "POST", json: { text: "Original", priority: "low" } });
  const { status, body } = await call(`/${t.id}`, { method: "PATCH", json: { completed: true } });
  assert.equal(status, 200);
  assert.equal(body.completed, true);
  assert.equal(body.text, "Original");
  assert.equal(body.priority, "low");
});

test("PATCH con datos inválidos -> 400 y con id inexistente -> 404", async () => {
  const { body: t } = await call("", { method: "POST", json: { text: "Para parchear" } });
  assert.equal((await call(`/${t.id}`, { method: "PATCH", json: {} })).status, 400);
  assert.equal((await call(`/${t.id}`, { method: "PATCH", json: { completed: "si" } })).status, 400);
  assert.equal((await call("/no-existe", { method: "PATCH", json: { completed: true } })).status, 404);
});

test("DELETE borra (204) y repetirlo da 404", async () => {
  const { body: t } = await call("", { method: "POST", json: { text: "Para borrar" } });
  assert.equal((await call(`/${t.id}`, { method: "DELETE" })).status, 204);
  assert.equal((await call(`/${t.id}`, { method: "DELETE" })).status, 404);
});

test("DELETE de un id que no existe -> 404 con mensaje genérico", async () => {
  const { status, body } = await call("/id-inventado", { method: "DELETE" });
  assert.equal(status, 404);
  assert.deepEqual(body, { error: "Recurso no encontrado." });
});

test("DELETE ?completed=true borra solo las completadas; sin el parámetro -> 400", async () => {
  const { body: hecha } = await call("", { method: "POST", json: { text: "Hecha" } });
  const { body: pendiente } = await call("", { method: "POST", json: { text: "Pendiente" } });
  await call(`/${hecha.id}`, { method: "PATCH", json: { completed: true } });

  assert.equal((await call("", { method: "DELETE" })).status, 400);
  assert.equal((await call("?completed=true", { method: "DELETE" })).status, 204);

  const ids = (await call("")).body.map((t) => t.id);
  assert.ok(!ids.includes(hecha.id));
  assert.ok(ids.includes(pendiente.id));
});

test("PUT /order reordena (200) y valida el cuerpo (400)", async () => {
  const { body: a } = await call("", { method: "POST", json: { text: "A" } });
  const { body: b } = await call("", { method: "POST", json: { text: "B" } });
  const actuales = (await call("")).body.map((t) => t.id);

  const invertido = [...actuales].reverse();
  const { status, body } = await call("/order", { method: "PUT", json: { ids: invertido } });
  assert.equal(status, 200);
  assert.deepEqual(body.map((t) => t.id), invertido);
  assert.ok(a.id && b.id);

  assert.equal((await call("/order", { method: "PUT", json: { ids: "nope" } })).status, 400);
  assert.equal((await call("/order", { method: "PUT", json: { ids: [a.id, a.id] } })).status, 400);
});

test("Ruta inexistente -> 404 en JSON", async () => {
  const res = await fetch(base.replace("/tasks", "/nada"));
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), { error: "Ruta no encontrada." });
});
