/**
 * Capa de CONTROLADORES: traduce entre HTTP y el servicio.
 *  1. Extrae los datos de la petición (req.params, req.body, req.query).
 *  2. Los VALIDA en la frontera de red (nunca se confía en el cliente).
 *  3. Llama al servicio con datos limpios y responde con el código HTTP exacto.
 * Los errores del servicio no se tratan aquí: se delegan con next(err) al
 * middleware global de errores.
 */
const taskService = require("../services/task.service");

const MAX_TEXT_LENGTH = 120; // igual que el maxlength del formulario del frontend
const PRIORITIES = ["low", "medium", "high"];

/** Respuesta de error de validación uniforme: { "error": "..." } con HTTP 400. */
const badRequest = (res, message) => res.status(400).json({ error: message });

/** Valida el texto; devuelve el mensaje de error o "" si es correcto. */
function textError(text) {
  if (typeof text !== "string" || text.trim().length === 0) {
    return "El texto es obligatorio y debe ser una cadena no vacía.";
  }
  if (text.trim().length > MAX_TEXT_LENGTH) {
    return `El texto no puede superar ${MAX_TEXT_LENGTH} caracteres.`;
  }
  return "";
}

const priorityError = (priority) =>
  PRIORITIES.includes(priority) ? "" : `La prioridad debe ser una de: ${PRIORITIES.join(", ")}.`;

/** Con Express 5, req.body es undefined si la petición no trae cuerpo JSON. */
const bodyOf = (req) => (req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : null);

// GET /api/v1/tasks
const obtenerTareas = (req, res) => {
  res.status(200).json(taskService.obtenerTodas());
};

// POST /api/v1/tasks  { text, priority? }  ->  201
const crearTarea = (req, res) => {
  const body = bodyOf(req);
  if (!body) return badRequest(res, "El cuerpo de la petición debe ser un objeto JSON.");

  const { text, priority = "medium" } = body; // la prioridad es opcional: por defecto "medium"
  const error = textError(text) || priorityError(priority);
  if (error) return badRequest(res, error);

  const nueva = taskService.crearTarea({ text: text.trim(), priority });
  res.status(201).json(nueva);
};

// PATCH /api/v1/tasks/:id  { text?, priority?, completed? }  ->  200
const actualizarTarea = (req, res) => {
  const body = bodyOf(req);
  if (!body) return badRequest(res, "El cuerpo de la petición debe ser un objeto JSON.");

  const changes = {};
  if ("text" in body) {
    const error = textError(body.text);
    if (error) return badRequest(res, error);
    changes.text = body.text.trim();
  }
  if ("priority" in body) {
    const error = priorityError(body.priority);
    if (error) return badRequest(res, error);
    changes.priority = body.priority;
  }
  if ("completed" in body) {
    if (typeof body.completed !== "boolean") return badRequest(res, "completed debe ser true o false.");
    changes.completed = body.completed;
  }
  if (Object.keys(changes).length === 0) {
    return badRequest(res, "Envía al menos uno de estos campos: text, priority, completed.");
  }

  res.status(200).json(taskService.actualizarTarea(req.params.id, changes));
};

// DELETE /api/v1/tasks/:id  ->  204
const eliminarTarea = (req, res) => {
  taskService.eliminarTarea(req.params.id);
  res.status(204).end();
};

// DELETE /api/v1/tasks?completed=true  ->  204 (borrado masivo)
const eliminarCompletadas = (req, res) => {
  if (req.query.completed !== "true") {
    return badRequest(res, "Para borrar en bloque usa el parámetro ?completed=true.");
  }
  taskService.eliminarCompletadas();
  res.status(204).end();
};

// PUT /api/v1/tasks/order  { ids: [...] }  ->  200 (reemplaza el orden completo: idempotente)
const reordenarTareas = (req, res) => {
  const body = bodyOf(req);
  const ids = body?.ids;
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) {
    return badRequest(res, "ids debe ser un array de identificadores (cadenas).");
  }
  if (new Set(ids).size !== ids.length) return badRequest(res, "ids no puede contener duplicados.");

  res.status(200).json(taskService.reordenar(ids));
};

module.exports = {
  obtenerTareas,
  crearTarea,
  actualizarTarea,
  eliminarTarea,
  eliminarCompletadas,
  reordenarTareas,
};
