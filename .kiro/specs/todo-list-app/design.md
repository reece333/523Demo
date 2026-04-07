# Design Document: Todo List App

## Overview

A browser-based to-do list application built with TypeScript, HTML, and CSS. The app runs entirely in the browser with no backend — all state is managed in memory and persisted to `localStorage`. The architecture is intentionally minimal: a single `main.ts` file handles all logic, and `style.css` handles all visual styling.

The core data flow is:
1. User interacts with the UI (add, toggle, delete)
2. The in-memory `Task[]` array is mutated
3. The UI is re-rendered from the current state
4. The updated state is persisted to `localStorage`

## Architecture

```mermaid
graph TD
    A[User Interaction] --> B[Event Handler in main.ts]
    B --> C[Mutate In-Memory Task Array]
    C --> D[Re-render Task List DOM]
    C --> E[Persist to localStorage]
    F[Page Load] --> G[Read from localStorage]
    G --> C
```

The app follows a simple unidirectional data flow pattern:
- State lives in a single `tasks: Task[]` array
- All mutations go through dedicated functions (`addTask`, `toggleTask`, `deleteTask`)
- After every mutation, `render()` and `saveTasks()` are called

No framework is used. DOM manipulation is done directly via the browser's native APIs.

## Components and Interfaces

### TypeScript Interface

```typescript
interface Task {
  id: string;       // unique identifier (e.g., crypto.randomUUID() or Date.now().toString())
  text: string;     // trimmed task description
  completed: boolean; // completion state
}
```

### Module Structure (`main.ts`)

| Function | Responsibility |
|---|---|
| `loadTasks(): Task[]` | Read and deserialize tasks from localStorage; return `[]` on missing/malformed data |
| `saveTasks(tasks: Task[]): void` | Serialize tasks to JSON and write to localStorage |
| `addTask(text: string): void` | Validate input, create Task, append to array, re-render, save |
| `toggleTask(id: string): void` | Find task by id, flip `completed`, re-render, save |
| `deleteTask(id: string): void` | Filter task by id from array, re-render, save |
| `render(): void` | Clear and rebuild the task list DOM from current `tasks` array |
| `init(): void` | Entry point — load tasks, render, attach event listeners |

### DOM Structure

```
<div id="app">
  <h1>Todo</h1>
  <div class="input-row">
    <input id="task-input" type="text" placeholder="Add a task..." />
    <button id="add-btn">Add</button>
  </div>
  <ul id="task-list">
    <!-- dynamically rendered Task_Items -->
    <li class="task-item [completed]" data-id="{id}">
      <span class="task-text">{text}</span>
      <button class="delete-btn">×</button>
    </li>
  </ul>
</div>
```

### Event Listeners

| Event | Target | Handler |
|---|---|---|
| `click` | `#add-btn` | Call `addTask` with input value |
| `keydown` (Enter) | `#task-input` | Call `addTask` with input value |
| `click` | `.task-item` (delegated) | Call `toggleTask` with `data-id` |
| `click` | `.delete-btn` (delegated, stops propagation) | Call `deleteTask` with `data-id` |

Event delegation is used on the task list container to avoid re-attaching listeners on every render.

## Data Models

### Task

```typescript
interface Task {
  id: string;
  text: string;
  completed: boolean;
}
```

### localStorage Schema

- **Key**: `"todo-list-app-tasks"` (consistent string constant)
- **Value**: JSON-serialized `Task[]` array
- **Example**: `[{"id":"1","text":"Buy milk","completed":false}]`

### Serialization / Deserialization

`saveTasks` uses `JSON.stringify(tasks)` and `loadTasks` uses `JSON.parse(raw)` wrapped in a `try/catch`. On any parse error or missing key, `loadTasks` returns `[]`.

```typescript
const STORAGE_KEY = "todo-list-app-tasks";

function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Task[];
  } catch {
    return [];
  }
}

function saveTasks(tasks: Task[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

**Property Reflection:** After reviewing all testable criteria, the following consolidations were made:
- 2.3 and 2.4 are combined into one property (completed class presence matches completed field)
- 3.2 is subsumed by the combined 2.3/2.4 property
- 4.3 is subsumed by 4.2 (extended to check DOM)
- 5.2 is subsumed by 5.1 (round-trip covers both directions)
- 2.2 is covered by the other mutation properties

### Property 1: Valid task creation produces correct shape

*For any* non-empty, non-whitespace-only string, calling `addTask` should produce a Task in the list with `text` equal to the trimmed input, `completed` equal to `false`, and a non-empty unique `id`.

**Validates: Requirements 1.2**

### Property 2: Adding a task grows the list and clears input

*For any* valid (non-whitespace) task text and any initial task list, calling `addTask` should increase the task list length by exactly 1 and leave the input field empty.

**Validates: Requirements 1.3**

### Property 3: Whitespace-only input is rejected

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines), calling `addTask` should leave the task list completely unchanged.

**Validates: Requirements 1.5**

### Property 4: Render order matches array order

*For any* array of Tasks, calling `render()` should produce DOM task items in the same order as the array, with each item's `data-id` matching the corresponding Task's `id`.

**Validates: Requirements 2.1**

### Property 5: Completed class reflects completed field

*For any* Task, the rendered Task_Item should have the `completed` CSS class applied if and only if the Task's `completed` field is `true`.

**Validates: Requirements 2.3, 2.4, 3.2**

### Property 6: Toggle flips completed state

*For any* Task in the list, calling `toggleTask` with its `id` should flip the `completed` field from `true` to `false` or from `false` to `true`. Calling `toggleTask` twice on the same task should return it to its original `completed` state.

**Validates: Requirements 3.1**

### Property 7: Every rendered task item contains a delete button

*For any* non-empty Task array, every rendered Task_Item in the DOM should contain exactly one element matching `.delete-btn`.

**Validates: Requirements 4.1**

### Property 8: Delete removes exactly the target task

*For any* Task list and any Task in that list, calling `deleteTask` with the Task's `id` should remove exactly that Task from the list, leaving all other Tasks unchanged and reducing the list length by exactly 1.

**Validates: Requirements 4.2, 4.3**

### Property 9: Persistence round-trip preserves task data

*For any* array of Tasks, calling `saveTasks` followed by `loadTasks` should return an array that is deeply equal to the original array (same ids, texts, and completed values in the same order).

**Validates: Requirements 5.1, 5.2**

### Property 10: Malformed storage data returns empty list without error

*For any* string that is not a valid JSON-serialized Task array, calling `loadTasks` when that string is in localStorage should return an empty array `[]` and should not throw any exception.

**Validates: Requirements 5.4**

## Error Handling

| Scenario | Behavior |
|---|---|
| `localStorage.getItem` returns `null` | `loadTasks` returns `[]` |
| `localStorage` data is malformed JSON | `loadTasks` catches the parse error and returns `[]` |
| `localStorage` data is valid JSON but wrong shape | `loadTasks` returns the parsed value cast as `Task[]`; downstream render handles gracefully |
| `addTask` called with empty/whitespace string | Silently ignored; no state change |
| `toggleTask` called with unknown id | No-op; task not found means no mutation |
| `deleteTask` called with unknown id | `filter` returns same array; no visible change |
| `localStorage.setItem` throws (e.g., storage quota exceeded) | Error propagates; consider wrapping in try/catch in production |

## Testing Strategy

### Approach

This feature uses a dual testing approach:
- **Unit/example tests** for specific scenarios, edge cases, and DOM wiring
- **Property-based tests** for universal correctness properties across randomized inputs

### Property-Based Testing Library

Use **fast-check** (TypeScript/JavaScript PBT library) for all property tests. Each property test runs a minimum of **100 iterations**.

```
npm install --save-dev fast-check
```

### Property Test Configuration

Each property test must be tagged with a comment referencing the design property:

```typescript
// Feature: todo-list-app, Property 1: Valid task creation produces correct shape
fc.assert(fc.property(fc.string({ minLength: 1 }).filter(s => s.trim().length > 0), (text) => {
  // ...
}), { numRuns: 100 });
```

### Property Tests (from Correctness Properties)

| Property | Test Description | Generator |
|---|---|---|
| Property 1 | Valid task creation shape | `fc.string` filtered to non-whitespace |
| Property 2 | Adding task grows list by 1 | `fc.array(taskArb)` + `fc.string` |
| Property 3 | Whitespace input rejected | `fc.string` of whitespace chars only |
| Property 4 | Render order matches array | `fc.array(taskArb)` |
| Property 5 | Completed class matches field | `fc.record({ id, text, completed: fc.boolean() })` |
| Property 6 | Toggle round-trip | `fc.array(taskArb, { minLength: 1 })` |
| Property 7 | Every item has delete button | `fc.array(taskArb, { minLength: 1 })` |
| Property 8 | Delete removes exactly one | `fc.array(taskArb, { minLength: 1 })` |
| Property 9 | Persistence round-trip | `fc.array(taskArb)` |
| Property 10 | Malformed storage returns [] | `fc.string` filtered to invalid JSON |

### Unit / Example Tests

- Smoke: DOM contains `#task-input` and `#add-btn` after `init()`
- Example: Pressing Enter creates a task identically to clicking Add
- Example: `loadTasks` returns `[]` when localStorage is empty (edge case 5.3)
- Example: Re-render after toggle updates DOM class
- Integration: Full add → toggle → delete → refresh cycle

### Test File Structure

```
src/
  main.ts
  main.test.ts       # unit + property tests
style.css
```
