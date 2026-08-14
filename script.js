const STORAGE_KEY = "taskBoardTasks";
const THEME_KEY = "taskBoardTheme";

const taskForm = document.getElementById("taskForm");
const taskTitleInput = document.getElementById("taskTitle");
const taskDescriptionInput = document.getElementById("taskDescription");
const taskCategoryInput = document.getElementById("taskCategory");
const taskPriorityInput = document.getElementById("taskPriority");

const searchInput = document.getElementById("searchInput");
const filterCategorySelect = document.getElementById("filterCategory");

const todoList = document.getElementById("todoList");
const progressList = document.getElementById("progressList");
const doneList = document.getElementById("doneList");

const countTodo = document.getElementById("countTodo");
const countProgress = document.getElementById("countProgress");
const countDone = document.getElementById("countDone");

const totalActiveEl = document.getElementById("totalActive");
const totalCompletedEl = document.getElementById("totalCompleted");

const themeToggle = document.getElementById("themeToggle");
const taskCardTemplate = document.getElementById("taskCardTemplate");

let tasks = loadTasks();
let draggedTaskId = null;

function loadTasks() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function initTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.checked = true;
  }
}

themeToggle.addEventListener("change", () => {
  document.body.classList.toggle("dark-mode", themeToggle.checked);
  localStorage.setItem(THEME_KEY, themeToggle.checked ? "dark" : "light");
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const newTask = {
    id: crypto.randomUUID(),
    title: taskTitleInput.value.trim(),
    description: taskDescriptionInput.value.trim(),
    category: taskCategoryInput.value,
    priority: taskPriorityInput.value,
    status: "To Do",
    createdAt: Date.now(),
  };

  if (!newTask.title) return;

  tasks.push(newTask);
  saveTasks();
  taskForm.reset();
  taskPriorityInput.value = "Medium";
  renderTasks();
});

function updateTaskStatus(taskId, newStatus) {
  const task = tasks.find((t) => t.id === taskId);
  if (task) {
    task.status = newStatus;
    saveTasks();
    renderTasks();
  }
}

function deleteTask(taskId) {
  tasks = tasks.filter((t) => t.id !== taskId);
  saveTasks();
  renderTasks();
}

function createTaskCard(task) {
  const clone = taskCardTemplate.content.cloneNode(true);
  const card = clone.querySelector(".task-card");

  card.classList.add(`priority-${task.priority}`);
  card.dataset.id = task.id;

  card.querySelector(".task-title").textContent = task.title;
  card.querySelector(".task-description").textContent =
    task.description || "No description";
  card.querySelector(".task-category").textContent = task.category;
  card.querySelector(".task-priority-tag").textContent = task.priority;

  const statusSelect = card.querySelector(".status-select");
  statusSelect.value = task.status;
  statusSelect.addEventListener("change", (e) => {
    updateTaskStatus(task.id, e.target.value);
  });

  card.querySelector(".btn-delete").addEventListener("click", () => {
    deleteTask(task.id);
  });

  card.addEventListener("dragstart", () => {
    draggedTaskId = task.id;
    card.classList.add("dragging");
  });

  card.addEventListener("dragend", () => {
    draggedTaskId = null;
    card.classList.remove("dragging");
  });

  return card;
}

function setupDropZones() {
  const lists = [todoList, progressList, doneList];

  lists.forEach((list) => {
    const column = list.closest(".column");

    list.addEventListener("dragover", (e) => {
      e.preventDefault();
      column.classList.add("drag-over");
    });

    list.addEventListener("dragleave", () => {
      column.classList.remove("drag-over");
    });

    list.addEventListener("drop", (e) => {
      e.preventDefault();
      column.classList.remove("drag-over");
      if (draggedTaskId) {
        updateTaskStatus(draggedTaskId, list.dataset.status);
      }
    });
  });
}

function getFilteredTasks() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const categoryFilter = filterCategorySelect.value;

  return tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm);
    const matchesCategory =
      categoryFilter === "All" || task.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });
}

function renderSummary() {
  const activeCount = tasks.filter((t) => t.status !== "Completed").length;
  const completedCount = tasks.filter((t) => t.status === "Completed").length;

  totalActiveEl.textContent = activeCount;
  totalCompletedEl.textContent = completedCount;
}

function renderTasks() {
  todoList.innerHTML = "";
  progressList.innerHTML = "";
  doneList.innerHTML = "";

  const filtered = getFilteredTasks();

  let todoCount = 0;
  let progressCount = 0;
  let doneCount = 0;

  filtered.forEach((task) => {
    const card = createTaskCard(task);

    if (task.status === "To Do") {
      todoList.appendChild(card);
      todoCount++;
    } else if (task.status === "In Progress") {
      progressList.appendChild(card);
      progressCount++;
    } else if (task.status === "Completed") {
      doneList.appendChild(card);
      doneCount++;
    }
  });

  countTodo.textContent = todoCount;
  countProgress.textContent = progressCount;
  countDone.textContent = doneCount;

  renderSummary();
}

searchInput.addEventListener("input", renderTasks);
filterCategorySelect.addEventListener("change", renderTasks);

initTheme();
setupDropZones();
renderTasks();
