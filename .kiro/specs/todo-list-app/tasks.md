# Implementation Plan: Todo List App

## Overview

Implement a browser-based to-do list app in TypeScript with no framework. All logic lives in `main.ts`, styles in `style.css`, and tests in `main.test.ts` using Vitest and fast-check.

## Tasks

- [x] 1. Set up project structure and core types
  - Create `src/main.ts` with the `Task` interface and `STORAGE_KEY` constant
  - Create `style.css` with dark theme base styles (background, text color, spacing)
  - Create `index.html` with the DOM structure: `#app`, `#task-input`, `#add-btn`, `#task-list`
  - Install dev dependencies: `typescript`, `vite`, `vitest`, `fast-check`
  - _Requirements: 1.1, 2.1, 6.1, 6.2, 6.3, 6.4_

- [x] 2. Implement localStorage persistence
  - [x] 2.1 Implement `loadTasks` and `saveTasks` in `main.ts`
    - `loadTasks` reads from `localStorage`, parses JSON, returns `[]` on missing/malformed data
    - `saveTasks` serializes tasks array to JSON and writes to `localStorage`
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ]* 2.2 Write property test for persistence round-trip (Property 9)
    - **Property 9: Persistence round-trip preserves task data**
    - **Validates: Requirements 5.1, 5.2**

  - [ ]* 2.3 Write property test for malformed storage (Property 10)
    - **Property 10: Malformed storage data returns empty list without error**
    - **Validates: Requirements 5.4**

- [x] 3. Implement core task mutation functions
  - [x] 3.1 Implement `addTask(text: string): void`
    - Trim input, reject empty/whitespace-only strings
    - Create Task with `crypto.randomUUID()`, trimmed text, `completed: false`
    - Push to `tasks` array, call `render()` and `saveTasks()`
    - _Requirements: 1.2, 1.3, 1.5_

  - [ ]* 3.2 Write property test for valid task creation shape (Property 1)
    - **Property 1: Valid task creation produces correct shape**
    - **Validates: Requirements 1.2**

  - [ ]* 3.3 Write property test for task list growth (Property 2)
    - **Property 2: Adding a task grows the list and clears input**
    - **Validates: Requirements 1.3**

  - [ ]* 3.4 Write property test for whitespace rejection (Property 3)
    - **Property 3: Whitespace-only input is rejected**
    - **Validates: Requirements 1.5**

  - [x] 3.5 Implement `toggleTask(id: string): void`
    - Find task by id, flip `completed` boolean, call `render()` and `saveTasks()`
    - _Requirements: 3.1, 3.2_

  - [ ]* 3.6 Write property test for toggle round-trip (Property 6)
    - **Property 6: Toggle flips completed state**
    - **Validates: Requirements 3.1**

  - [x] 3.7 Implement `deleteTask(id: string): void`
    - Filter task by id from array, call `render()` and `saveTasks()`
    - _Requirements: 4.2, 4.3_

  - [ ]* 3.8 Write property test for delete removes exactly one (Property 8)
    - **Property 8: Delete removes exactly the target task**
    - **Validates: Requirements 4.2, 4.3**

- [x] 4. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement `render()` and DOM wiring
  - [x] 5.1 Implement `render(): void`
    - Clear `#task-list`, iterate `tasks` array, create `<li>` elements with `data-id`, `task-text` span, and `delete-btn` button
    - Apply `completed` CSS class when `task.completed` is `true`
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 4.1_

  - [ ]* 5.2 Write property test for render order (Property 4)
    - **Property 4: Render order matches array order**
    - **Validates: Requirements 2.1**

  - [ ]* 5.3 Write property test for completed class (Property 5)
    - **Property 5: Completed class reflects completed field**
    - **Validates: Requirements 2.3, 2.4, 3.2**

  - [ ]* 5.4 Write property test for delete button presence (Property 7)
    - **Property 7: Every rendered task item contains a delete button**
    - **Validates: Requirements 4.1**

  - [x] 5.5 Implement `init(): void` and attach event listeners
    - Load tasks from storage, call `render()`
    - Attach `click` on `#add-btn` → `addTask`
    - Attach `keydown` (Enter) on `#task-input` → `addTask`
    - Attach delegated `click` on `#task-list` → `toggleTask` or `deleteTask` (stop propagation on delete)
    - _Requirements: 1.1, 1.4, 3.1, 4.2_

  - [ ]* 5.6 Write unit tests for `init()` and event wiring
    - Smoke: DOM contains `#task-input` and `#add-btn` after `init()`
    - Example: Enter key creates task identically to clicking Add
    - Example: `loadTasks` returns `[]` when localStorage is empty
    - _Requirements: 1.1, 1.4, 5.3_

- [x] 6. Apply dark theme styles in `style.css`
  - Dark background (`#1a1a1a` or similar) on `body` and `#app`
  - Light text color with sufficient contrast
  - Consistent spacing for `.input-row`, `#task-input`, `#add-btn`, `.task-item`
  - Strikethrough and muted color on `.task-item.completed .task-text`
  - Style `.delete-btn` as a small, unobtrusive button
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 7. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Property tests use fast-check with a minimum of 100 iterations per property
- Unit tests use Vitest; mock `localStorage` with `vi.stubGlobal` or `jsdom`
