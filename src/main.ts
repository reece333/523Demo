export interface Task {
  id: string;
  text: string;
  completed: boolean;
}

export const STORAGE_KEY = "todo-list-app-tasks";

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Task[];
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export let tasks: Task[] = [];

export function render(): void {
  const list = document.getElementById("task-list");
  if (!list) return;
  list.innerHTML = "";
  for (const task of tasks) {
    const li = document.createElement("li");
    li.className = "task-item" + (task.completed ? " completed" : "");
    li.dataset.id = task.id;

    const span = document.createElement("span");
    span.className = "task-text";
    span.textContent = task.text;

    const btn = document.createElement("button");
    btn.className = "delete-btn";
    btn.textContent = "×";

    li.appendChild(span);
    li.appendChild(btn);
    list.appendChild(li);
  }
}

export function addTask(text: string): void {
  const trimmed = text.trim();
  if (!trimmed) return;
  tasks.push({ id: crypto.randomUUID(), text: trimmed, completed: false });
  render();
  saveTasks(tasks);
}

export function toggleTask(id: string): void {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  render();
  saveTasks(tasks);
}

export function deleteTask(id: string): void {
  tasks.splice(0, tasks.length, ...tasks.filter((t) => t.id !== id));
  render();
  saveTasks(tasks);
}

export function init(): void {
  const loaded = loadTasks();
  tasks.splice(0, tasks.length, ...loaded);
  render();

  const input = document.getElementById("task-input") as HTMLInputElement | null;
  const addBtn = document.getElementById("add-btn");
  const taskList = document.getElementById("task-list");

  addBtn?.addEventListener("click", () => {
    if (input) {
      addTask(input.value);
      input.value = "";
    }
  });

  input?.addEventListener("keydown", (e: KeyboardEvent) => {
    if (e.key === "Enter") {
      addTask(input.value);
      input.value = "";
    }
  });

  taskList?.addEventListener("click", (e: MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.classList.contains("delete-btn")) {
      e.stopPropagation();
      const li = target.closest<HTMLElement>("[data-id]");
      if (li?.dataset.id) deleteTask(li.dataset.id);
    } else {
      const li = target.closest<HTMLElement>("[data-id]");
      if (li?.dataset.id) toggleTask(li.dataset.id);
    }
  });
}

if (typeof document !== 'undefined' && document.readyState !== undefined) {
  document.addEventListener('DOMContentLoaded', init);
}
