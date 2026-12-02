import "./style.css";

type Status = "todo" | "doing" | "done";
type Priority = "low" | "normal" | "high";
type View = "all" | Status;

interface Task {
  id: string;
  title: string;
  note: string;
  project: string;
  status: Status;
  priority: Priority;
  due: string;
  createdAt: number;
}

const KEY = "dayframe.tasks.v1";
const order: readonly Status[] = ["todo", "doing", "done"];
const labels: Record<Status, string> = { todo: "To do", doing: "In progress", done: "Done" };
const priorities: Record<Priority, string> = { low: "Low", normal: "Normal", high: "High" };
const day = (offset: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
};

function starterTasks(): Task[] {
  const now = Date.now();
  return [
    { id: "df-01", title: "Map the first-run experience", note: "Trim the welcome flow down to the useful bits.", project: "Northstar", status: "doing", priority: "high", due: day(0), createdAt: now - 1000 },
    { id: "df-02", title: "Review the icon set", note: "Check the small sizes on a light background.", project: "Studio", status: "todo", priority: "normal", due: day(1), createdAt: now - 2000 },
    { id: "df-03", title: "Send notes from the customer call", note: "Three takeaways and one follow-up question.", project: "Northstar", status: "todo", priority: "high", due: day(0), createdAt: now - 3000 },
    { id: "df-04", title: "Update the component checklist", note: "Add keyboard states and empty states.", project: "Studio", status: "doing", priority: "normal", due: day(2), createdAt: now - 4000 },
    { id: "df-05", title: "Sketch the settings page", note: "Keep the first pass calm and compact.", project: "Sidecar", status: "todo", priority: "low", due: day(4), createdAt: now - 5000 },
    { id: "df-06", title: "Share the sprint recap", note: "Wrap up what shipped and what moved.", project: "Northstar", status: "done", priority: "normal", due: day(-1), createdAt: now - 6000 },
    { id: "df-07", title: "Polish the mobile card spacing", note: "The board should breathe on a small screen.", project: "Studio", status: "done", priority: "low", due: day(-2), createdAt: now - 7000 },
  ];
}

function isStatus(value: unknown): value is Status {
  return value === "todo" || value === "doing" || value === "done";
}
function isPriority(value: unknown): value is Priority {
  return value === "low" || value === "normal" || value === "high";
}
function isTask(value: unknown): value is Task {
  if (!value || typeof value !== "object") return false;
  const task = value as Partial<Task>;
  return typeof task.id === "string" && typeof task.title === "string"
    && typeof task.note === "string" && typeof task.project === "string"
    && isStatus(task.status) && isPriority(task.priority)
    && typeof task.due === "string" && typeof task.createdAt === "number";
}
function loadTasks(): Task[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (Array.isArray(saved) && saved.every(isTask)) return saved;
  } catch {
    localStorage.removeItem(KEY);
  }
  return starterTasks();
}
function esc(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}
function displayDate(value: string): string {
  if (!value) return "No due date";
  if (value === day(0)) return "Today";
  if (value === day(1)) return "Tomorrow";
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? "No due date" : new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
}

const root = document.querySelector<HTMLDivElement>("#app");
if (!root) throw new Error("App root is missing");

root.innerHTML = `
  <aside class="sidebar">
    <a class="brand" href="#"><span class="brand-mark">d</span><span>dayframe<small>WEEKLY WORKSPACE</small></span></a>
    <div class="workspace-label">YOUR SPACE</div>
    <div class="workspace-switch"><span class="workspace-avatar">N</span><span><b>Northstar Studio</b><small>Personal workspace</small></span><span class="switch-caret">⌄</span></div>
    <nav class="side-nav" aria-label="Task views">
      <button class="nav-item active" data-view="all"><span class="nav-icon">▦</span> My tasks <span class="nav-count" id="nav-all">0</span></button>
      <button class="nav-item" data-view="todo"><span class="nav-icon">◷</span> To do <span class="nav-count" id="nav-todo">0</span></button>
      <button class="nav-item" data-view="doing"><span class="nav-icon">◉</span> In progress <span class="nav-count" id="nav-doing">0</span></button>
      <button class="nav-item" data-view="done"><span class="nav-icon">✓</span> Completed <span class="nav-count" id="nav-done">0</span></button>
    </nav>
    <div class="side-projects"><div class="side-section-title">PROJECTS <button id="add-project" aria-label="Add a project">＋</button></div><div id="project-list"></div></div>
    <div class="sidebar-foot"><span class="sparkle">✳</span><span><b>One step at a time.</b><small>Small progress counts.</small></span></div>
  </aside>
  <main class="main-area">
    <header class="topbar"><div class="breadcrumbs"><span>Workspace</span><i>/</i><b id="view-title">My tasks</b></div><div class="top-actions"><label class="search-box" for="search-input"><span>⌕</span><input id="search-input" placeholder="Search tasks…" autocomplete="off"><kbd>⌘ K</kbd></label><button class="avatar" aria-label="Profile">A</button></div></header>
    <div class="content-wrap">
      <section class="welcome-row"><div><div class="date-line"><span class="date-dot"></span><span id="today-label"></span></div><h1 id="greeting">Good morning, Alex<span>.</span></h1><p>A clear view of what’s moving and what’s next.</p></div><button class="button button-primary" id="create-task"><span>＋</span> New task</button></section>
      <section class="overview-grid" aria-label="Task overview">
        <article class="overview-card"><div><span>OPEN TASKS</span><i class="overview-icon soft-orange">◷</i></div><b id="stat-open">0</b><small id="stat-open-note">Ready when you are</small><div class="mini-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></article>
        <article class="overview-card"><div><span>IN PROGRESS</span><i class="overview-icon soft-green">◉</i></div><b id="stat-doing">0</b><small id="stat-doing-note">Moving forward</small><div class="progress-track"><span id="progress-fill"></span></div></article>
        <article class="overview-card"><div><span>COMPLETED</span><i class="overview-icon soft-blue">✓</i></div><b id="stat-done">0</b><small id="stat-done-note">A few good wins</small><div class="sparkline"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></article>
      </section>
      <section class="board-section">
        <div class="board-heading"><div><span class="section-kicker">YOUR WORK, IN FRAME</span><h2>Task board <span id="task-total">0</span></h2></div><div class="board-tools"><button class="filter-button active" data-filter="all">All tasks</button><button class="filter-button" data-filter="high">High priority</button><button class="sort-button" id="sort-button" title="Sort by due date">↕ <span>Due date</span></button></div></div>
        <div class="board" id="board"></div>
      </section>
      <footer><span>DAYFRAME · TYPE-SAFE TASK BOARD</span><span>Your tasks are stored in this browser only</span></footer>
    </div>
  </main>
  <dialog id="task-dialog"><form id="task-form" method="dialog">
    <div class="dialog-top"><div><span class="section-kicker">MAKE A LITTLE ROOM</span><h2>New task</h2></div><button type="button" class="dialog-close" id="close-dialog" aria-label="Close">×</button></div>
    <label class="form-label" for="task-title">Task name</label><input id="task-title" name="title" class="form-input" maxlength="80" placeholder="What needs doing?" required>
    <label class="form-label" for="task-note">A little context <span>optional</span></label><textarea id="task-note" name="note" class="form-input form-textarea" maxlength="180" placeholder="Add a helpful detail…"></textarea>
    <div class="form-grid"><div><label class="form-label" for="task-project">Project</label><input id="task-project" name="project" class="form-input" maxlength="32" value="Northstar"></div><div><label class="form-label" for="task-due">Due date</label><input id="task-due" name="due" type="date" class="form-input"></div></div>
    <div class="form-grid"><div><label class="form-label" for="task-status">Status</label><select id="task-status" name="status" class="form-input"><option value="todo">To do</option><option value="doing">In progress</option><option value="done">Done</option></select></div><div><label class="form-label" for="task-priority">Priority</label><select id="task-priority" name="priority" class="form-input"><option value="normal">Normal</option><option value="high">High</option><option value="low">Low</option></select></div></div>
    <div class="dialog-actions"><button type="button" class="button button-quiet" id="cancel-dialog">Cancel</button><button type="submit" class="button button-primary">Add task <span>↗</span></button></div>
  </form></dialog>
  <div id="toast" class="toast" role="status" aria-live="polite"></div>
`;

const board = document.querySelector<HTMLDivElement>("#board")!;
const dialog = document.querySelector<HTMLDialogElement>("#task-dialog")!;
const form = document.querySelector<HTMLFormElement>("#task-form")!;
const search = document.querySelector<HTMLInputElement>("#search-input")!;
let tasks: Task[] = loadTasks();
let activeView: View = "all";
let highOnly = false;
let ascending = true;
let toastTimer = 0;

function persist(): void { localStorage.setItem(KEY, JSON.stringify(tasks)); }
function toast(message: string): void {
  const node = document.querySelector<HTMLDivElement>("#toast")!;
  node.textContent = message; node.classList.add("visible"); window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => node.classList.remove("visible"), 2200);
}
function dueSort(a: Task, b: Task): number {
  return (a.due || "9999-12-31").localeCompare(b.due || "9999-12-31") * (ascending ? 1 : -1);
}
function visibleTasks(): Task[] {
  const query = search.value.trim().toLocaleLowerCase();
  return tasks.filter((task) => (activeView === "all" || task.status === activeView)
    && (!highOnly || task.priority === "high")
    && (!query || `${task.title} ${task.note} ${task.project}`.toLocaleLowerCase().includes(query)))
    .sort(dueSort);
}
function taskCard(task: Task): string {
  const dueClass = task.status !== "done" && task.due && task.due < day(0) ? " overdue" : "";
  const next = order[(order.indexOf(task.status) + 1) % order.length];
  const initials = task.project.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
  return `<article class="task-card" data-task-id="${esc(task.id)}">
    <div class="task-card-top"><span class="priority-tag priority-${task.priority}"><i></i>${priorities[task.priority]}</span><button class="more-button" data-action="delete" data-id="${esc(task.id)}" aria-label="Delete ${esc(task.title)}" title="Delete task">···</button></div>
    <h3>${esc(task.title)}</h3>${task.note ? `<p class="task-note">${esc(task.note)}</p>` : ""}
    <div class="task-meta"><span class="project-avatar">${esc(initials || "P")}</span><span class="project-name">${esc(task.project)}</span><span class="meta-spacer"></span><span class="due-date${dueClass}"><i>◷</i>${displayDate(task.due)}</span></div>
    <div class="task-card-bottom"><span class="status-label ${task.status}"><i></i>${labels[task.status]}</span><button class="move-button" data-action="move" data-id="${esc(task.id)}" aria-label="Move task to ${labels[next]}">↗</button></div>
  </article>`;
}
function render(): void {
  const todo = tasks.filter((task) => task.status === "todo");
  const doing = tasks.filter((task) => task.status === "doing");
  const done = tasks.filter((task) => task.status === "done");
  const open = todo.length + doing.length;
  const overdue = tasks.filter((task) => task.status !== "done" && task.due && task.due < day(0)).length;
  (document.querySelector<HTMLElement>("#nav-all")!).textContent = String(tasks.length);
  (document.querySelector<HTMLElement>("#nav-todo")!).textContent = String(todo.length);
  (document.querySelector<HTMLElement>("#nav-doing")!).textContent = String(doing.length);
  (document.querySelector<HTMLElement>("#nav-done")!).textContent = String(done.length);
  (document.querySelector<HTMLElement>("#stat-open")!).textContent = String(open).padStart(2, "0");
  (document.querySelector<HTMLElement>("#stat-open-note")!).textContent = overdue ? `${overdue} past due · make a fresh plan` : "Ready when you are";
  (document.querySelector<HTMLElement>("#stat-doing")!).textContent = String(doing.length).padStart(2, "0");
  (document.querySelector<HTMLElement>("#stat-doing-note")!).textContent = doing.length ? "Keep the momentum" : "Pick something to begin";
  (document.querySelector<HTMLElement>("#stat-done")!).textContent = String(done.length).padStart(2, "0");
  (document.querySelector<HTMLElement>("#stat-done-note")!).textContent = done.length ? `${done.length} good ${done.length === 1 ? "win" : "wins"} so far` : "Your next win is waiting";
  (document.querySelector<HTMLElement>("#progress-fill")!).style.width = `${tasks.length ? Math.round(done.length / tasks.length * 100) : 0}%`;
  (document.querySelector<HTMLElement>("#task-total")!).textContent = String(tasks.length);
  (document.querySelector<HTMLElement>("#view-title")!).textContent = activeView === "all" ? "My tasks" : labels[activeView];
  document.querySelectorAll<HTMLButtonElement>(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === activeView));
  document.querySelectorAll<HTMLButtonElement>(".filter-button").forEach((button) => button.classList.toggle("active", button.dataset.filter === (highOnly ? "high" : "all")));
  const visible = visibleTasks();
  const columns: Array<{ status: Status; title: string; help: string }> = [
    { status: "todo", title: "To do", help: "A good place to start" },
    { status: "doing", title: "In progress", help: "Things are moving" },
    { status: "done", title: "Done", help: "Look at you go" },
  ];
  board.innerHTML = columns.map(({ status, title, help }) => {
    const cards = visible.filter((task) => task.status === status);
    return `<section class="board-column ${status}"><div class="column-heading"><div><span class="column-mark ${status}"></span><h3>${title}</h3><b>${cards.length}</b></div><button class="column-add" data-add-status="${status}" aria-label="Add ${title} task">＋</button></div><p class="column-description">${help}</p><div class="card-stack">${cards.length ? cards.map(taskCard).join("") : `<div class="empty-column"><span>${status === "todo" ? "✳" : status === "doing" ? "◌" : "✓"}</span><b>Nothing here just yet</b><small>${status === "done" ? "Your wins will show up here." : "Add a task or move one over."}</small></div>`}</div></section>`;
  }).join("");
  const projects = [...new Set(tasks.map((task) => task.project).filter(Boolean))].sort();
  (document.querySelector<HTMLDivElement>("#project-list")!).innerHTML = projects.map((project, index) => `<button class="project-link" data-project="${esc(project)}"><span class="project-dot project-dot-${index % 4}"></span>${esc(project)}<span>${tasks.filter((task) => task.project === project).length}</span></button>`).join("");
  const hour = new Date().getHours();
  (document.querySelector<HTMLElement>("#greeting")!).innerHTML = `${hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"}, Alex<span>.</span>`;
  (document.querySelector<HTMLElement>("#today-label")!).textContent = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(new Date());
}
function openDialog(status: Status = "todo"): void {
  form.reset();
  (document.querySelector<HTMLInputElement>("#task-project")!).value = "Northstar";
  (document.querySelector<HTMLSelectElement>("#task-status")!).value = status;
  dialog.showModal();
  document.querySelector<HTMLInputElement>("#task-title")!.focus();
}

document.querySelector<HTMLButtonElement>("#create-task")!.addEventListener("click", () => openDialog());
document.querySelector<HTMLButtonElement>("#close-dialog")!.addEventListener("click", () => dialog.close());
document.querySelector<HTMLButtonElement>("#cancel-dialog")!.addEventListener("click", () => dialog.close());
document.querySelector<HTMLButtonElement>("#sort-button")!.addEventListener("click", () => { ascending = !ascending; render(); toast(ascending ? "Earliest due dates first" : "Latest due dates first"); });
document.querySelector<HTMLButtonElement>("#add-project")!.addEventListener("click", () => { openDialog(); (document.querySelector<HTMLInputElement>("#task-project")!).value = ""; });
search.addEventListener("input", render);
document.querySelectorAll<HTMLButtonElement>(".nav-item").forEach((button) => button.addEventListener("click", () => {
  const view = button.dataset.view;
  if (view === "all" || isStatus(view)) { activeView = view; render(); }
}));
document.querySelectorAll<HTMLButtonElement>(".filter-button").forEach((button) => button.addEventListener("click", () => { highOnly = button.dataset.filter === "high"; render(); }));

board.addEventListener("click", (event: MouseEvent) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const action = target.closest<HTMLButtonElement>("button[data-action]");
  if (action?.dataset.id) {
    const index = tasks.findIndex((task) => task.id === action.dataset.id);
    if (index < 0) return;
    if (action.dataset.action === "delete") { const [removed] = tasks.splice(index, 1); persist(); render(); toast(`Removed “${removed.title}”`); }
    if (action.dataset.action === "move") { const task = tasks[index]; task.status = order[(order.indexOf(task.status) + 1) % order.length]; persist(); render(); toast(`Moved to ${labels[task.status].toLowerCase()}`); }
    return;
  }
  const status = target.closest<HTMLButtonElement>("button[data-add-status]")?.dataset.addStatus;
  if (status && isStatus(status)) openDialog(status);
});
document.querySelector<HTMLDivElement>("#project-list")!.addEventListener("click", (event: MouseEvent) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const project = target.closest<HTMLButtonElement>("button[data-project]")?.dataset.project;
  if (project) { search.value = project; activeView = "all"; render(); }
});
form.addEventListener("submit", (event: SubmitEvent) => {
  event.preventDefault();
  const data = new FormData(form);
  const title = String(data.get("title") ?? "").trim();
  if (!title) return;
  const statusValue: unknown = data.get("status");
  const priorityValue: unknown = data.get("priority");
  const newTask: Task = {
    id: crypto.randomUUID(), title, note: String(data.get("note") ?? "").trim(),
    project: String(data.get("project") ?? "").trim() || "General",
    status: isStatus(statusValue) ? statusValue : "todo",
    priority: isPriority(priorityValue) ? priorityValue : "normal",
    due: String(data.get("due") ?? ""), createdAt: Date.now(),
  };
  tasks = [newTask, ...tasks]; persist(); activeView = "all"; highOnly = false; search.value = "";
  dialog.close(); render(); toast("Task added to your dayframe");
});
window.addEventListener("keydown", (event: KeyboardEvent) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); search.focus(); }
  if (event.key === "/" && document.activeElement !== search) { event.preventDefault(); search.focus(); }
});
render();
