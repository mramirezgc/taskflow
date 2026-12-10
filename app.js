/* =========================================================
   TaskFlow · app.js
   Flujo: estado (array) -> guardar -> render. La UI siempre se
   dibuja a partir del array "tasks" (única fuente de verdad).
   ========================================================= */
"use strict";

const STORAGE_KEY = "taskflow.tasks";

/**
 * Una tarea de la lista.
 * @typedef {Object} Task
 * @property {string} id - Identificador único.
 * @property {string} text - Descripción de la tarea.
 * @property {"low"|"medium"|"high"} priority - Prioridad.
 * @property {boolean} completed - true si está completada.
 * @property {number} createdAt - Fecha de creación (milisegundos desde 1970).
 */

/** Longitud máxima de la descripción (coincide con el maxlength del HTML). */
const MAX_TASK_LENGTH = 120;

/** @type {Task[]} */
let tasks = []; // se rellena cuando la Promise de loadTasks() se cumple (ver el final del archivo)
let currentFilter = "all";
let currentSearch = "";
/** Prioridad filtrada: "all", "low", "medium" o "high". No se guarda en LocalStorage. */
let currentPriority = "all";
/** Id de la tarea que se está editando (null = ninguna). No se guarda en LocalStorage. */
let editingId = null;


/* ---------- Referencias al DOM ---------- */
const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const prioritySelect = document.getElementById("task-priority");
const errorMsg = document.getElementById("form-error");
const list = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const template = document.getElementById("task-template");
const filterButtons = document.querySelectorAll("[data-filter]");
const clearDoneBtn = document.getElementById("clear-done");
const reorderHint = document.getElementById("reorder-hint");
const srStatus = document.getElementById("sr-status");
const searchInput = document.getElementById("task-search");
const priorityFilter = document.getElementById("priority-filter");
const PRIORITY_LABEL = { low: "Baja", medium: "Media", high: "Alta" };

/** Prioridades permitidas ("low", "medium", "high"). */
const VALID_PRIORITIES = Object.keys(PRIORITY_LABEL);

/* Clases de Tailwind por prioridad. Deben escribirse COMPLETAS (no construidas
   con concatenación) para que Tailwind las detecte al compilar el CSS. */
const PRIORITY_CLASS = {
  low: "bg-blue-600",
  medium: "bg-amber-600",
  high: "bg-red-600",
};

/* ---------- Persistencia (LocalStorage con Promises) ----------
   LocalStorage es síncrono, pero lo envolvemos en Promises para que el resto de
   la app no dependa de ello: mañana se podría cambiar por fetch() a un servidor
   sin tocar nada más. Una Promise = "te prometo el resultado más adelante". */

/**
 * Limpia los datos leídos de LocalStorage: descarta lo que no sea una tarea
 * válida (sin id o sin texto) y corrige los campos que falten o sean incorrectos.
 * @param {unknown} data - Lo que se leyó de LocalStorage (puede estar corrupto).
 * @returns {Task[]} Lista de tareas válidas (vacía si data no es un array).
 */
function sanitizeTasks(data) {
  if (!Array.isArray(data)) return [];
  return data
    .filter((t) => t && typeof t.id === "string" && typeof t.text === "string" && t.text.trim() !== "")
    .map((t) => ({
      id: t.id,
      text: t.text,
      priority: VALID_PRIORITIES.includes(t.priority) ? t.priority : "medium",
      completed: t.completed === true,
      createdAt: Number.isFinite(t.createdAt) ? t.createdAt : 0,
    }));
}

/**
 * Carga las tareas guardadas en LocalStorage.
 * @returns {Promise<Task[]>} Se cumple con las tareas; se rechaza si el JSON está
 *   corrupto o LocalStorage está bloqueado.
 */
function loadTasks() {
  return new Promise((resolve, reject) => {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      resolve(sanitizeTasks(data)); // se cumple: entrego las tareas ya limpias
    } catch (error) {
      reject(error); // se rompe: JSON corrupto o LocalStorage bloqueado
    }
  });
}

/**
 * Guarda el array `tasks` en LocalStorage.
 * @returns {Promise<void>} Se rechaza si no se puede guardar (modo privado, lleno).
 */
function saveTasks() {
  return new Promise((resolve, reject) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      resolve();
    } catch (error) {
      reject(error); // modo privado o almacenamiento lleno
    }
  });
}

/* Guarda sin bloquear la UI. Si falla, la app sigue funcionando en memoria. */
function persist() {
  saveTasks().catch((error) => console.warn("No se pudo guardar:", error));
}

/* ---------- Operaciones sobre las tareas ---------- */
/** @returns {string} Un identificador único para una tarea nueva. */
function generateId() {
  return crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(16).slice(2);
}

/**
 * Añade una tarea nueva al principio de la lista, la guarda y redibuja.
 * Si la prioridad no es válida, usa "medium".
 * @param {string} text - Descripción (ya validada).
 * @param {string} priority - "low", "medium" o "high".
 */
function addTask(text, priority) {
  const safePriority = VALID_PRIORITIES.includes(priority) ? priority : "medium";
  tasks.unshift({ id: generateId(), text, priority: safePriority, completed: false, createdAt: Date.now() });
  update();
}

/**
 * Marca una tarea como completada o pendiente (invierte su estado).
 * @param {string} id - Identificador de la tarea.
 */
function toggleTask(id) {
  // Busca en el array la tarea cuyo id coincide con el recibido
  const task = tasks.find((t) => t.id === id);
  // Si existe, invierte completed: true pasa a false y false a true
  if (task) task.completed = !task.completed;
  // Guarda el array y vuelve a dibujar la lista con el filtro activo
  update();
}

/**
 * Cambia el texto y la prioridad de una tarea ya creada y termina la edición.
 * Si la prioridad no es válida, se conserva la que tenía.
 * @param {string} id - Identificador de la tarea.
 * @param {string} text - Nueva descripción (ya validada).
 * @param {string} priority - "low", "medium" o "high".
 */
function updateTask(id, text, priority) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.text = text;
    if (VALID_PRIORITIES.includes(priority)) task.priority = priority;
  }
  editingId = null;
  update();
}

/**
 * Elimina una tarea.
 * @param {string} id - Identificador de la tarea.
 */
function deleteTask(id) {
  if (editingId === id) editingId = null;
  tasks = tasks.filter((t) => t.id !== id);
  update();
}

/** Elimina todas las tareas completadas. */
function clearCompleted() {
  tasks = tasks.filter((t) => !t.completed);
  update();
}

/* Guarda + redibuja. Se llama tras cualquier cambio. */
function update() {
  persist();
  render();
}

/* ---------- Renderizado ---------- */
/**
 * Devuelve solo las tareas completadas (filter crea un array nuevo, no toca el original).
 * @param {Task[]} list
 * @returns {Task[]}
 */
function getCompletedTasks(list) {
  return list.filter((task) => task.completed);
}

/**
 * Devuelve solo las tareas pendientes (las que NO están completadas).
 * @param {Task[]} list
 * @returns {Task[]}
 */
function getPendingTasks(list) {
  return list.filter((task) => !task.completed);
}

/**
 * Convierte el timestamp createdAt en una fecha legible.
 * @param {number} timestamp - Milisegundos desde 1970.
 * @returns {string} La fecha formateada, o "" si no hay una fecha válida.
 */
function formatCreatedAt(timestamp) {
  const date = new Date(timestamp);
  if (!timestamp || Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("es", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Indica si hay algún filtro, búsqueda o prioridad activos (es decir, si la lista
 * que se ve no es la lista completa).
 * @returns {boolean}
 */
function isListNarrowed() {
  return currentFilter !== "all" || currentPriority !== "all" || currentSearch.trim() !== "";
}

/**
 * Devuelve las tareas que se deben mostrar según el filtro, la prioridad y la búsqueda.
 * @returns {Task[]}
 */
function getVisibleTasks() {
  // 1. Primero el filtro (Todas, Pendientes, Completadas)
  let visible = tasks;
  if (currentFilter === "pending") visible = getPendingTasks(tasks);
  else if (currentFilter === "done") visible = getCompletedTasks(tasks);

  // 2. Después la prioridad
  if (currentPriority !== "all") {
    visible = visible.filter((task) => task.priority === currentPriority);
  }

  // 3. Por último la búsqueda
  const query = currentSearch.trim().toLowerCase();
  if (query === "") return visible;
  return visible.filter((task) => task.text.toLowerCase().includes(query));
}

/** Redibuja la lista de tareas, el mensaje de lista vacía y las estadísticas. */
function render() {
  list.replaceChildren(); // vaciar la lista
  const visible = getVisibleTasks();

  visible.forEach((task) => {
    const item = template.content.firstElementChild.cloneNode(true);
    const checkId = "check-" + task.id; // id único => label asociado al checkbox

    item.dataset.id = task.id;
    // data-done activa los estilos "group-data-done:" de Tailwind (tachado, gris)
    // En el filtro "Completadas" se resaltan en verde (data-highlight); en el resto, tachadas y grises
    if (task.completed) {
      if (currentFilter === "done") item.dataset.highlight = "true";
      else item.dataset.done = "true";
    } else if (currentFilter === "pending") {
      item.dataset.pending = "true"; // en el filtro "Pendientes" se resaltan en naranja
    }

    const check = item.querySelector("[data-check]");
    check.id = checkId;
    check.checked = task.completed;

    const label = item.querySelector("[data-text]");
    label.htmlFor = checkId;
    label.textContent = task.text; // textContent evita inyección de HTML (XSS)

    const created = item.querySelector("[data-created]");
    const createdLabel = formatCreatedAt(task.createdAt);
    created.dateTime = createdLabel ? new Date(task.createdAt).toISOString() : "";
    created.textContent = createdLabel ? "Creada el " + createdLabel : "";
    created.hidden = !createdLabel;

    const badge = item.querySelector("[data-badge]");
    badge.textContent = PRIORITY_LABEL[task.priority] || "Media";
    badge.classList.add(PRIORITY_CLASS[task.priority] || PRIORITY_CLASS.medium);

    const del = item.querySelector("[data-delete]");
    del.setAttribute("aria-label", "Eliminar tarea: " + task.text);

    // Reordenar solo tiene sentido viendo TODAS las tareas (con filtro o búsqueda, el orden sería ambiguo)
    const handle = item.querySelector("[data-handle]");
    handle.hidden = isListNarrowed();
    handle.setAttribute("aria-label", "Reordenar tarea: " + task.text + ". Usa las flechas arriba y abajo.");

    const editBtn = item.querySelector("[data-edit]");
    editBtn.setAttribute("aria-label", "Editar tarea: " + task.text);

    // Si esta es la tarea que se edita, se muestra el formulario en lugar de su contenido
    if (task.id === editingId) {
      [check, item.querySelector("[data-view]"), badge, editBtn, del, handle].forEach((el) => (el.hidden = true));
      item.querySelector("[data-edit-form]").hidden = false;
      item.querySelector("[data-edit-text]").value = task.text;
      item.querySelector("[data-edit-priority]").value = task.priority;
    }

    list.appendChild(item);
  });

  reorderHint.hidden = isListNarrowed() || tasks.length < 2;
  renderEmptyState(visible.length);
  renderStats();
}

function renderEmptyState(visibleCount) {
  const messages = {
    all: "No tienes tareas todavía. ¡Añade la primera!",
    pending: "No hay tareas pendientes. 🎉",
    done: "Aún no has completado ninguna tarea.",
  };
  emptyState.hidden = visibleCount > 0;

  const query = currentSearch.trim();
  if (tasks.length > 0 && query !== "") {
    emptyState.textContent = `No hay tareas que coincidan con «${query}».`;
  } else if (tasks.length > 0 && currentPriority !== "all") {
    emptyState.textContent = `No hay tareas con prioridad ${PRIORITY_LABEL[currentPriority].toLowerCase()}.`;
  } else {
    emptyState.textContent = messages[currentFilter];
  }
}

function renderStats() {
  const total = tasks.length;
  const done = getCompletedTasks(tasks).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-done").textContent = done;
  document.getElementById("stat-pending").textContent = total - done;
  document.getElementById("stat-percent").textContent = percent;
  document.getElementById("progress-bar").style.width = percent + "%";
  document.getElementById("progress").setAttribute("aria-valuenow", percent);
  clearDoneBtn.disabled = done === 0;
}

/* ---------- Eventos ---------- */
/**
 * Valida la descripción de una tarea.
 * @param {string} text - Texto ya sin espacios al principio ni al final.
 * @returns {string} El mensaje de error, o "" si el texto es válido.
 */
function validateTaskText(text) {
  if (!text) return "Escribe una descripción para la tarea.";
  if (text.length > MAX_TASK_LENGTH) return `La descripción no puede superar ${MAX_TASK_LENGTH} caracteres.`;
  return "";
}

/**
 * Muestra un error bajo el formulario y devuelve el foco al campo de texto.
 * @param {string} message
 */
function showFormError(message) {
  errorMsg.textContent = message;
  errorMsg.hidden = false;
  input.focus();
}

/** Oculta el error, limpia el formulario y devuelve el foco al campo de texto. */
function resetForm() {
  errorMsg.hidden = true;
  form.reset();
  prioritySelect.value = "medium";
  input.focus();
}

form.addEventListener("submit", (e) => {
  e.preventDefault(); // evita que el formulario recargue la página
  const text = input.value.trim();

  const error = validateTaskText(text);
  if (error) {
    showFormError(error);
    return;
  }

  addTask(text, prioritySelect.value);
  resetForm();
});

/* Delegación de eventos: un único listener para toda la lista */
list.addEventListener("change", (e) => {
  if (e.target.matches("[data-check]")) {
    toggleTask(e.target.closest("[data-task]").dataset.id);
  }
});

list.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-delete]");
  if (!btn) return;
  const item = btn.closest("[data-task]");
  item.dataset.removing = "true"; // activa la animación de salida (data-removing:)
  setTimeout(() => deleteTask(item.dataset.id), 200);
});

/* ---------- Editar una tarea ----------
   Al pulsar ✎ se guarda su id en editingId y render() muestra el formulario
   de edición en lugar del texto. Guardar valida igual que al crear la tarea. */
/** Sale del modo edición y devuelve el foco al botón ✎ de esa tarea. */
function cancelEdit() {
  const id = editingId;
  editingId = null;
  render();
  if (id) list.querySelector(`[data-id="${CSS.escape(id)}"] [data-edit]`)?.focus();
}

list.addEventListener("click", (e) => {
  const editBtn = e.target.closest("[data-edit]");
  if (editBtn) {
    editingId = editBtn.closest("[data-task]").dataset.id;
    render();
    const field = list.querySelector("[data-edit-form]:not([hidden]) [data-edit-text]");
    field?.focus();
    field?.select();
    return;
  }
  if (e.target.closest("[data-cancel]")) cancelEdit();
});

list.addEventListener("submit", (e) => {
  const editForm = e.target.closest("[data-edit-form]");
  if (!editForm) return;
  e.preventDefault(); // evita que el formulario recargue la página

  const text = editForm.querySelector("[data-edit-text]").value.trim();
  const error = validateTaskText(text);
  const errorEl = editForm.querySelector("[data-edit-error]");
  if (error) {
    errorEl.textContent = error;
    errorEl.hidden = false;
    editForm.querySelector("[data-edit-text]").focus();
    return;
  }

  const id = editForm.closest("[data-task]").dataset.id;
  updateTask(id, text, editForm.querySelector("[data-edit-priority]").value);
  list.querySelector(`[data-id="${CSS.escape(id)}"] [data-edit]`)?.focus();
  srStatus.textContent = "Tarea actualizada.";
});

/* Escape cancela la edición */
list.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && e.target.closest("[data-edit-form]")) cancelEdit();
});
searchInput.addEventListener("input", () => {
  // 1. guarda lo escrito en tu variable
  currentSearch = searchInput.value;
  editingId = null; // al buscar se sale del modo edición
  // 2. llama a render()
  render();
});
/* Filtro por prioridad: se actualiza la lista al cambiar la opción */
priorityFilter.addEventListener("change", () => {
  currentPriority = priorityFilter.value;
  editingId = null; // al filtrar se sale del modo edición
  render();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    editingId = null; // al filtrar se sale del modo edición
    // El aspecto del botón activo lo da Tailwind con aria-pressed:*
    filterButtons.forEach((b) => b.setAttribute("aria-pressed", b === btn));
    render();
  });
});

clearDoneBtn.addEventListener("click", clearCompleted);

/* ---------- Reordenar: arrastrar y soltar ----------
   Se usan Pointer Events (no la API "draggable" de HTML5) porque funcionan igual
   con ratón, dedo y lápiz. La API nativa no funciona bien en pantallas táctiles.
   Idea: mientras se arrastra, se mueve el <li> en el DOM; al soltar, se lee el
   nuevo orden del DOM, se reordena el array "tasks" y se guarda. */
let dragItem = null;

list.addEventListener("pointerdown", (e) => {
  const handle = e.target.closest("[data-handle]");
  if (!handle || e.button > 0) return; // solo botón principal / toque
  dragItem = handle.closest("[data-task]");
  dragItem.dataset.dragging = "true";
  try {
    handle.setPointerCapture(e.pointerId); // seguir recibiendo eventos aunque el puntero salga del asa
  } catch {
    /* algunos entornos no permiten capturar el puntero; el arrastre sigue funcionando */
  }
});

list.addEventListener("pointermove", (e) => {
  if (!dragItem) return;

  // Desplazamiento automático si se arrastra cerca del borde de la pantalla
  if (e.clientY < 60) window.scrollBy(0, -12);
  else if (e.clientY > window.innerHeight - 60) window.scrollBy(0, 12);

  // ¿Sobre qué tarea está el puntero?
  const over = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-task]");
  if (!over || over === dragItem || over.parentElement !== list) return;

  // Mitad superior => colocar antes; mitad inferior => colocar después
  const rect = over.getBoundingClientRect();
  const placeAfter = e.clientY > rect.top + rect.height / 2;
  list.insertBefore(dragItem, placeAfter ? over.nextSibling : over);
});

function endDrag() {
  if (!dragItem) return;
  delete dragItem.dataset.dragging;
  dragItem = null;

  // Nuevo orden = orden actual de los <li> en el DOM
  const order = [...list.querySelectorAll("[data-task]")].map((li) => li.dataset.id);
  if (order.length !== tasks.length) return; // seguridad: solo con todas visibles
  tasks.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  persist(); // el DOM ya está en el orden correcto: no hace falta redibujar
}
list.addEventListener("pointerup", endDrag);
list.addEventListener("pointercancel", endDrag);

/* Alternativa accesible: con el asa enfocada, flechas ↑ ↓ mueven la tarea */
list.addEventListener("keydown", (e) => {
  const handle = e.target.closest("[data-handle]");
  if (!handle || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
  e.preventDefault(); // evita que la página haga scroll

  const id = handle.closest("[data-task]").dataset.id;
  const from = tasks.findIndex((t) => t.id === id);
  const to = e.key === "ArrowUp" ? from - 1 : from + 1;
  if (to < 0 || to >= tasks.length) return;

  [tasks[from], tasks[to]] = [tasks[to], tasks[from]];
  update();
  list.querySelector(`[data-id="${CSS.escape(id)}"] [data-handle]`)?.focus(); // conservar el foco
  srStatus.textContent = `Tarea movida a la posición ${to + 1} de ${tasks.length}.`;
});

/* Primer pintado: esperamos a que la Promise entregue las tareas guardadas */
loadTasks()
  .then((saved) => {
    tasks = saved;
  })
  .catch((error) => {
    console.warn("No se pudieron cargar las tareas:", error);
    tasks = []; // empezamos vacíos
  })
  .finally(render); // tanto si salió bien como mal, dibujamos la pantalla
