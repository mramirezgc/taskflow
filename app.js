/* =========================================================
   TaskFlow · app.js
   Flujo: estado (array) -> guardar -> render. La UI siempre se
   dibuja a partir del array "tasks" (única fuente de verdad).
   ========================================================= */
"use strict";

const STORAGE_KEY = "taskflow.tasks";

/* Estructura de una tarea:
   { id: string, text: string, priority: "low"|"medium"|"high",
     completed: boolean, createdAt: number } */

let tasks = loadTasks();
let currentFilter = "all";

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

const PRIORITY_LABEL = { low: "Baja", medium: "Media", high: "Alta" };

/* Clases de Tailwind por prioridad. Deben escribirse COMPLETAS (no construidas
   con concatenación) para que Tailwind las detecte al compilar el CSS. */
const PRIORITY_CLASS = {
  low: "bg-blue-600",
  medium: "bg-amber-600",
  high: "bg-red-600",
};

/* ---------- Persistencia (LocalStorage) ---------- */
function loadTasks() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return []; // JSON corrupto o LocalStorage bloqueado
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    /* modo privado o almacenamiento lleno: la app sigue funcionando en memoria */
  }
}

/* ---------- Operaciones sobre las tareas ---------- */
function generateId() {
  return crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(16).slice(2);
}

function addTask(text, priority) {
  tasks.unshift({ id: generateId(), text, priority, completed: false, createdAt: Date.now() });
  update();
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) task.completed = !task.completed;
  update();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  update();
}

function clearCompleted() {
  tasks = tasks.filter((t) => !t.completed);
  update();
}

/* Guarda + redibuja. Se llama tras cualquier cambio. */
function update() {
  saveTasks();
  render();
}

/* ---------- Renderizado ---------- */
function getVisibleTasks() {
  if (currentFilter === "pending") return tasks.filter((t) => !t.completed);
  if (currentFilter === "done") return tasks.filter((t) => t.completed);
  return tasks;
}

function render() {
  list.replaceChildren(); // vaciar la lista
  const visible = getVisibleTasks();

  visible.forEach((task) => {
    const item = template.content.firstElementChild.cloneNode(true);
    const checkId = "check-" + task.id; // id único => label asociado al checkbox

    item.dataset.id = task.id;
    // data-done activa los estilos "group-data-done:" de Tailwind (tachado, gris)
    if (task.completed) item.dataset.done = "true";

    const check = item.querySelector("[data-check]");
    check.id = checkId;
    check.checked = task.completed;

    const label = item.querySelector("[data-text]");
    label.htmlFor = checkId;
    label.textContent = task.text; // textContent evita inyección de HTML (XSS)

    const badge = item.querySelector("[data-badge]");
    badge.textContent = PRIORITY_LABEL[task.priority] || "Media";
    badge.classList.add(PRIORITY_CLASS[task.priority] || PRIORITY_CLASS.medium);

    const del = item.querySelector("[data-delete]");
    del.setAttribute("aria-label", "Eliminar tarea: " + task.text);

    list.appendChild(item);
  });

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
  emptyState.textContent = messages[currentFilter];
}

function renderStats() {
  const total = tasks.length;
  const done = tasks.filter((t) => t.completed).length;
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
form.addEventListener("submit", (e) => {
  e.preventDefault(); // evita que el formulario recargue la página
  const text = input.value.trim();

  if (!text) {
    errorMsg.textContent = "Escribe una descripción para la tarea.";
    errorMsg.hidden = false;
    input.focus();
    return;
  }

  errorMsg.hidden = true;
  addTask(text, prioritySelect.value);
  form.reset();
  prioritySelect.value = "medium";
  input.focus();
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

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    // El aspecto del botón activo lo da Tailwind con aria-pressed:*
    filterButtons.forEach((b) => b.setAttribute("aria-pressed", b === btn));
    render();
  });
});

clearDoneBtn.addEventListener("click", clearCompleted);

/* Primer pintado al cargar la página */
render();
