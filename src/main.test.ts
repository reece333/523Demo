import { describe, it, expect, beforeEach } from "vitest";
import { STORAGE_KEY, loadTasks, saveTasks, addTask, toggleTask, deleteTask, tasks, render, init, Task } from "./main";

describe("main", () => {
  it("exports STORAGE_KEY constant", () => {
    expect(STORAGE_KEY).toBe("todo-list-app-tasks");
  });
});

describe("loadTasks", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("returns [] when localStorage is empty", () => {
    expect(loadTasks()).toEqual([]);
  });

  it("returns [] when localStorage has malformed JSON", () => {
    localStorage.setItem(STORAGE_KEY, "not-valid-json{{{");
    expect(loadTasks()).toEqual([]);
  });

  it("returns [] when localStorage key is missing", () => {
    localStorage.removeItem(STORAGE_KEY);
    expect(loadTasks()).toEqual([]);
  });
});

describe("saveTasks / loadTasks round-trip", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("preserves an empty array", () => {
    saveTasks([]);
    expect(loadTasks()).toEqual([]);
  });

  it("preserves a single task", () => {
    const tasks: Task[] = [{ id: "1", text: "Buy milk", completed: false }];
    saveTasks(tasks);
    expect(loadTasks()).toEqual(tasks);
  });

  it("preserves multiple tasks with mixed completed states", () => {
    const tasks: Task[] = [
      { id: "1", text: "Task one", completed: false },
      { id: "2", text: "Task two", completed: true },
    ];
    saveTasks(tasks);
    expect(loadTasks()).toEqual(tasks);
  });
});

describe("addTask", () => {
  beforeEach(() => {
    tasks.length = 0;
    localStorage.clear();
  });

  it("increases tasks.length by 1 when adding a valid task", () => {
    addTask("Buy milk");
    expect(tasks.length).toBe(1);
  });

  it("creates a task with trimmed text, completed=false, and non-empty id", () => {
    addTask("  Hello world  ");
    expect(tasks[0].text).toBe("Hello world");
    expect(tasks[0].completed).toBe(false);
    expect(tasks[0].id).toBeTruthy();
  });

  it("does not change tasks array when given whitespace-only string", () => {
    addTask("   ");
    expect(tasks.length).toBe(0);
  });

  it("does not change tasks array when given empty string", () => {
    addTask("");
    expect(tasks.length).toBe(0);
  });
});

describe("toggleTask", () => {
  beforeEach(() => {
    tasks.length = 0;
    localStorage.clear();
  });

  it("flips completed from false to true", () => {
    addTask("Buy milk");
    const id = tasks[0].id;
    toggleTask(id);
    expect(tasks[0].completed).toBe(true);
  });

  it("flips completed from true to false", () => {
    addTask("Buy milk");
    const id = tasks[0].id;
    toggleTask(id);
    toggleTask(id);
    expect(tasks[0].completed).toBe(false);
  });

  it("toggling twice returns to original state", () => {
    addTask("Buy milk");
    const id = tasks[0].id;
    const original = tasks[0].completed;
    toggleTask(id);
    toggleTask(id);
    expect(tasks[0].completed).toBe(original);
  });

  it("is a no-op when id is unknown", () => {
    addTask("Buy milk");
    const snapshot = [...tasks.map((t) => ({ ...t }))];
    toggleTask("non-existent-id");
    expect(tasks).toEqual(snapshot);
  });
});

describe("deleteTask", () => {
  beforeEach(() => {
    tasks.length = 0;
    localStorage.clear();
  });

  it("reduces tasks.length by 1", () => {
    addTask("Task A");
    addTask("Task B");
    const id = tasks[0].id;
    deleteTask(id);
    expect(tasks.length).toBe(1);
  });

  it("removes the deleted task from the array", () => {
    addTask("Task A");
    const id = tasks[0].id;
    deleteTask(id);
    expect(tasks.find((t) => t.id === id)).toBeUndefined();
  });

  it("leaves other tasks unchanged", () => {
    addTask("Task A");
    addTask("Task B");
    const idA = tasks[0].id;
    const idB = tasks[1].id;
    deleteTask(idA);
    expect(tasks.length).toBe(1);
    expect(tasks[0].id).toBe(idB);
    expect(tasks[0].text).toBe("Task B");
  });

  it("is a no-op when id is unknown", () => {
    addTask("Task A");
    addTask("Task B");
    const snapshot = tasks.map((t) => ({ ...t }));
    deleteTask("non-existent-id");
    expect(tasks).toEqual(snapshot);
  });
});

describe("render", () => {
  beforeEach(() => {
    tasks.length = 0;
    localStorage.clear();
    document.body.innerHTML = `<ul id="task-list"></ul>`;
  });

  it("renders correct number of li elements", () => {
    tasks.push(
      { id: "1", text: "Task A", completed: false },
      { id: "2", text: "Task B", completed: true },
      { id: "3", text: "Task C", completed: false }
    );
    render();
    const items = document.querySelectorAll("#task-list li");
    expect(items.length).toBe(3);
  });

  it("each li has correct data-id", () => {
    tasks.push(
      { id: "abc", text: "Task A", completed: false },
      { id: "xyz", text: "Task B", completed: false }
    );
    render();
    const items = document.querySelectorAll<HTMLElement>("#task-list li");
    expect(items[0].dataset.id).toBe("abc");
    expect(items[1].dataset.id).toBe("xyz");
  });

  it("completed task has 'completed' CSS class", () => {
    tasks.push({ id: "1", text: "Done", completed: true });
    render();
    const li = document.querySelector("#task-list li");
    expect(li?.classList.contains("completed")).toBe(true);
  });

  it("non-completed task does not have 'completed' CSS class", () => {
    tasks.push({ id: "1", text: "Pending", completed: false });
    render();
    const li = document.querySelector("#task-list li");
    expect(li?.classList.contains("completed")).toBe(false);
  });

  it("each li contains a .delete-btn button", () => {
    tasks.push(
      { id: "1", text: "Task A", completed: false },
      { id: "2", text: "Task B", completed: true }
    );
    render();
    const items = document.querySelectorAll("#task-list li");
    items.forEach((li) => {
      expect(li.querySelector(".delete-btn")).not.toBeNull();
    });
  });

  it("render order matches tasks array order", () => {
    tasks.push(
      { id: "first", text: "First", completed: false },
      { id: "second", text: "Second", completed: false },
      { id: "third", text: "Third", completed: false }
    );
    render();
    const items = document.querySelectorAll<HTMLElement>("#task-list li");
    expect(items[0].dataset.id).toBe("first");
    expect(items[1].dataset.id).toBe("second");
    expect(items[2].dataset.id).toBe("third");
  });
});

describe("init", () => {
  beforeEach(() => {
    tasks.length = 0;
    localStorage.clear();
    document.body.innerHTML = `
      <input id="task-input" type="text" />
      <button id="add-btn">Add</button>
      <ul id="task-list"></ul>
    `;
  });

  it("smoke: DOM contains #task-input and #add-btn after init()", () => {
    init();
    expect(document.getElementById("task-input")).not.toBeNull();
    expect(document.getElementById("add-btn")).not.toBeNull();
  });

  it("loadTasks returns [] when localStorage is empty and init handles it", () => {
    init();
    expect(tasks.length).toBe(0);
    expect(document.querySelectorAll("#task-list li").length).toBe(0);
  });

  it("clicking Add button creates a task", () => {
    init();
    const input = document.getElementById("task-input") as HTMLInputElement;
    const addBtn = document.getElementById("add-btn")!;
    input.value = "Click task";
    addBtn.click();
    expect(tasks.length).toBe(1);
    expect(tasks[0].text).toBe("Click task");
  });

  it("pressing Enter creates a task identically to clicking Add", () => {
    init();
    const input = document.getElementById("task-input") as HTMLInputElement;
    const addBtn = document.getElementById("add-btn")!;

    // Add via click
    input.value = "Task via click";
    addBtn.click();
    const clickTask = { ...tasks[0] };

    tasks.length = 0;
    localStorage.clear();

    // Add via Enter key
    input.value = "Task via enter";
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    const enterTask = { ...tasks[0] };

    expect(clickTask.text).toBe("Task via click");
    expect(enterTask.text).toBe("Task via enter");
    expect(clickTask.completed).toBe(enterTask.completed);
  });

  it("clicking a task item toggles it", () => {
    init();
    const input = document.getElementById("task-input") as HTMLInputElement;
    const addBtn = document.getElementById("add-btn")!;
    input.value = "Toggle me";
    addBtn.click();

    const li = document.querySelector<HTMLElement>("#task-list li")!;
    li.click();
    expect(tasks[0].completed).toBe(true);
  });

  it("clicking delete button removes the task", () => {
    init();
    const input = document.getElementById("task-input") as HTMLInputElement;
    const addBtn = document.getElementById("add-btn")!;
    input.value = "Delete me";
    addBtn.click();
    expect(tasks.length).toBe(1);

    const deleteBtn = document.querySelector<HTMLElement>(".delete-btn")!;
    deleteBtn.click();
    expect(tasks.length).toBe(0);
  });
});
