const STORAGE_KEY = 'todos';
const USER_KEY = 'username';
const DARK_KEY = 'darkMode';

// --- Auth ---

function loadUsername() {
  return localStorage.getItem(USER_KEY) || null;
}

function saveUsername(name) {
  try {
    localStorage.setItem(USER_KEY, name);
  } catch {
    alert('Could not save your name. Storage may be full or unavailable.');
    return false;
  }
  return true;
}

function clearUsername() {
  localStorage.removeItem(USER_KEY);
}

// --- Todos ---

function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTodos(todos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

const pendingDeletes = new Map(); // id -> timerId

function renderTodos(todos) {
  const list = document.getElementById('todo-list');
  list.innerHTML = '';

  todos.forEach((todo) => {
    const isPending = pendingDeletes.has(todo.id);

    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.done ? ' done' : '') + (isPending ? ' pending-delete' : '');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.done;
    checkbox.id = 'cb-' + todo.id;
    checkbox.disabled = isPending;
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    const label = document.createElement('label');
    label.htmlFor = 'cb-' + todo.id;
    label.textContent = todo.text;

    if (isPending) {
      const undoBtn = document.createElement('button');
      undoBtn.className = 'undo-btn';
      undoBtn.textContent = 'Undo';
      undoBtn.setAttribute('aria-label', 'Undo delete');
      undoBtn.addEventListener('click', () => undoDelete(todo.id));
      li.append(checkbox, label, undoBtn);
    } else {
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.textContent = '×';
      deleteBtn.setAttribute('aria-label', 'Delete task');
      deleteBtn.addEventListener('click', () => startDelete(todo.id));
      li.append(checkbox, label, deleteBtn);
    }

    list.appendChild(li);
  });

  const clearBtn = document.getElementById('clear-completed-btn');
  clearBtn.hidden = !todos.some((t) => t.done);
}

function addTodo(text) {
  const todos = loadTodos();
  todos.push({ id: createId(), text, done: false });
  saveTodos(todos);
  renderTodos(todos);
}

function toggleTodo(id) {
  const todos = loadTodos();
  const todo = todos.find((t) => t.id === id);
  if (todo) todo.done = !todo.done;
  saveTodos(todos);
  renderTodos(todos);
}

function startDelete(id) {
  const timerId = setTimeout(() => {
    pendingDeletes.delete(id);
    const todos = loadTodos().filter((t) => t.id !== id);
    saveTodos(todos);
    renderTodos(todos);
  }, 5000);
  pendingDeletes.set(id, timerId);
  renderTodos(loadTodos());
}

function undoDelete(id) {
  clearTimeout(pendingDeletes.get(id));
  pendingDeletes.delete(id);
  renderTodos(loadTodos());
}

function clearCompleted() {
  const todos = loadTodos().filter((t) => !t.done);
  saveTodos(todos);
  renderTodos(todos);
}

// --- Screens ---

function showApp(username) {
  document.getElementById('login-screen').hidden = true;
  document.getElementById('app-screen').hidden = false;
  document.getElementById('greeting').textContent = 'Welcome back, ' + username + '.';
  renderTodos(loadTodos());
}

function showLogin() {
  document.getElementById('login-screen').hidden = false;
  document.getElementById('app-screen').hidden = true;
}

// --- Dark mode ---

function applyDarkMode(enabled) {
  document.body.classList.toggle('dark', enabled);
  const btn = document.getElementById('dark-mode-btn');
  if (btn) btn.textContent = enabled ? '🌙' : '☀️';
}

function toggleDarkMode() {
  const enabled = !document.body.classList.contains('dark');
  localStorage.setItem(DARK_KEY, enabled ? '1' : '0');
  applyDarkMode(enabled);
}

// --- Boot ---

applyDarkMode(localStorage.getItem(DARK_KEY) === '1');

const username = loadUsername();
if (username) {
  showApp(username);
} else {
  showLogin();
}

document.getElementById('login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('username-input');
  const name = input.value.trim();
  if (!name) return;
  if (saveUsername(name)) {
    showApp(name);
  }
});

document.getElementById('dark-mode-btn').addEventListener('click', toggleDarkMode);

document.getElementById('clear-completed-btn').addEventListener('click', clearCompleted);

document.getElementById('logout-btn').addEventListener('click', () => {
  clearUsername();
  showLogin();
});

document.getElementById('todo-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('todo-input');
  const text = input.value.trim();
  if (!text) return;
  addTodo(text);
  input.value = '';
});
