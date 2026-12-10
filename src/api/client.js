/* =========================================================
   TaskFlow · src/api/client.js
   Capa de red del frontend: es el ÚNICO archivo que conoce la URL del servidor
   y que llama a fetch(). El resto de la app usa estas funciones y no sabe
   nada de HTTP.
   ========================================================= */

/** Dirección de la API: tu servidor local si abres la web en tu ordenador, y el de Render en producción. */
const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);
export const API_URL = isLocal
  ? "http://localhost:3000/api/v1/tasks"
  : "https://taskflow-jg0l.onrender.com/api/v1/tasks";

/** Tiempo máximo de espera por petición (ms). Alto a propósito: el plan gratuito de Render tarda 30-60 s en despertar. */
const TIMEOUT_MS = 60000;

/**
 * Error de la API. `status` es el código HTTP (400, 404, 500...) o 0 si ni siquiera
 * hubo respuesta (servidor caído, sin red, tiempo agotado).
 */
export class ApiError extends Error {
  /**
   * @param {string} message - Mensaje apto para mostrar al usuario.
   * @param {number} status
   */
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/**
 * Hace una petición a la API y devuelve el JSON de la respuesta (null si es un 204).
 * @param {string} path - Ruta añadida a API_URL (ej. "/123" o "?completed=true").
 * @param {{method?: string, body?: unknown}} [options]
 * @returns {Promise<any>}
 * @throws {ApiError}
 */
async function request(path = "", { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    // fetch solo rechaza si no hay respuesta: servidor caído, sin red, CORS o timeout
    const message =
      error.name === "TimeoutError"
        ? "El servidor tardó demasiado en responder."
        : "No se pudo conectar con el servidor. ¿Está arrancado?";
    throw new ApiError(message, 0);
  }

  if (response.status === 204) return null; // éxito sin cuerpo (DELETE)

  const data = await response.json().catch(() => null); // puede no ser JSON
  if (!response.ok) {
    // fetch NO rechaza con un 400/404/500: hay que comprobar response.ok a mano
    throw new ApiError(data?.error || `Error inesperado del servidor (${response.status}).`, response.status);
  }
  return data;
}

export const api = {
  /** @returns {Promise<object[]>} Lista de tareas (ver typedef Task en app.js). */
  getTasks: () => request(),
  createTask: (task) => request("", { method: "POST", body: task }),
  updateTask: (id, changes) => request(`/${encodeURIComponent(id)}`, { method: "PATCH", body: changes }),
  deleteTask: (id) => request(`/${encodeURIComponent(id)}`, { method: "DELETE" }),
  deleteCompleted: () => request("?completed=true", { method: "DELETE" }),
  reorderTasks: (ids) => request("/order", { method: "PUT", body: { ids } }),
};
