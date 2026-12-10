/**
 * Capa de SERVICIOS: lógica de negocio pura.
 * No sabe nada de Express, HTTP, req ni res: solo recibe datos y devuelve datos
 * (o lanza errores). Por eso se puede probar con tests unitarios sin levantar red.
 *
 * Persistencia simulada: un array en memoria. Se pierde al reiniciar el servidor.
 * Cuando haya base de datos real, solo habrá que cambiar este archivo.
 */
const { randomUUID } = require("node:crypto");

/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} text
 * @property {"low"|"medium"|"high"} priority
 * @property {boolean} completed
 * @property {number} createdAt - milisegundos desde 1970
 */

/** @type {Task[]} */
let tasks = [];

/** Devuelve copias para que nadie fuera del servicio pueda mutar el array interno. */
const copy = (task) => ({ ...task });

/** @returns {Task[]} Todas las tareas, en su orden actual. */
function obtenerTodas() {
  return tasks.map(copy);
}

/**
 * Crea una tarea nueva y la coloca la primera de la lista.
 * @param {{text: string, priority: string}} data - Datos ya validados por el controlador.
 * @returns {Task}
 */
function crearTarea({ text, priority }) {
  const task = { id: randomUUID(), text, priority, completed: false, createdAt: Date.now() };
  tasks.unshift(task);
  return copy(task);
}

/**
 * Modifica parcialmente una tarea (solo los campos recibidos).
 * @param {string} id
 * @param {{text?: string, priority?: string, completed?: boolean}} changes
 * @returns {Task}
 * @throws {Error} 'NOT_FOUND' si el id no existe.
 */
function actualizarTarea(id, changes) {
  const task = tasks.find((t) => t.id === id);
  if (!task) throw new Error("NOT_FOUND");
  Object.assign(task, changes);
  return copy(task);
}

/**
 * Elimina una tarea.
 * @param {string} id
 * @throws {Error} 'NOT_FOUND' si el id no existe.
 */
function eliminarTarea(id) {
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) throw new Error("NOT_FOUND");
  tasks.splice(index, 1);
}

/** Elimina todas las tareas completadas. @returns {number} Cuántas se eliminaron. */
function eliminarCompletadas() {
  const before = tasks.length;
  tasks = tasks.filter((t) => !t.completed);
  return before - tasks.length;
}

/**
 * Reordena la lista según un array de ids. Los ids desconocidos se ignoran y las
 * tareas que no aparecen en `ids` se quedan al final (así una petición con la lista
 * algo desactualizada no pierde tareas).
 * @param {string[]} ids
 * @returns {Task[]} La lista ya reordenada.
 */
function reordenar(ids) {
  const position = new Map(ids.map((id, index) => [id, index]));
  const rank = (task) => (position.has(task.id) ? position.get(task.id) : Infinity);
  // Array.prototype.sort es estable: las tareas sin posición conservan su orden relativo.
  tasks.sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) < rank(b) ? -1 : 1));
  return obtenerTodas();
}

module.exports = { obtenerTodas, crearTarea, actualizarTarea, eliminarTarea, eliminarCompletadas, reordenar };
