// ===== Elements =====
const baseUrlInput = document.getElementById('baseUrl');
const connectBtn = document.getElementById('connectBtn');
const urlHint = document.getElementById('urlHint');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const pingText = document.getElementById('pingText');
const taskForm = document.getElementById('taskForm');
const taskTitle = document.getElementById('taskTitle');
const taskLog = document.getElementById('taskLog');
const taskCount = document.getElementById('taskCount');
const emptyState = document.getElementById('emptyState');
const echoBtn = document.getElementById('echoBtn');
const echoOutput = document.getElementById('echoOutput');

const STORAGE_KEY = 'taskConsole.baseUrl';

// ===== Init: restore saved base URL =====
const savedUrl = localStorage.getItem(STORAGE_KEY);
if (savedUrl) {
  baseUrlInput.value = savedUrl;
  urlHint.textContent = 'Loaded from last session. Reconnecting…';
  checkHealth();
  loadTasks();
} else {
  urlHint.textContent = 'Saved locally in this browser.';
}

// ===== Helpers =====
function getBaseUrl() {
  return baseUrlInput.value.trim().replace(/\/+$/, '');
}

function setStatus(state, label) {
  statusDot.className = 'dot ' + state;
  statusText.textContent = label;
}

function setPing(ms) {
  pingText.textContent = ms === null ? '–– ms' : `${ms} ms`;
}

// ===== Connection check =====
async function checkHealth() {
  const base = getBaseUrl();
  if (!base) {
    setStatus('bad', 'no url set');
    setPing(null);
    return;
  }

  setStatus('pending', 'connecting…');
  const start = performance.now();

  try {
    const res = await fetch(`${base}/health`);
    const elapsed = Math.round(performance.now() - start);
    if (res.ok) {
      setStatus('live', 'connected');
      setPing(elapsed);
    } else {
      setStatus('bad', `error ${res.status}`);
      setPing(elapsed);
    }
  } catch (err) {
    setStatus('bad', 'unreachable');
    setPing(null);
  }
}

connectBtn.addEventListener('click', () => {
  const base = getBaseUrl();
  if (!base) return;
  localStorage.setItem(STORAGE_KEY, base);
  urlHint.textContent = 'Saved locally in this browser.';
  checkHealth();
  loadTasks();
});

baseUrlInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') connectBtn.click();
});

// Re-check periodically so cold-start wake-ups get reflected automatically
setInterval(checkHealth, 20000);

// ===== Task rendering =====
function renderTasks(tasks) {
  taskLog.innerHTML = '';
  taskCount.textContent = tasks.length;

  if (!tasks.length) {
    taskLog.appendChild(emptyState);
    return;
  }

  tasks.forEach((task) => {
    const row = document.createElement('div');
    row.className = 'task-row';
    row.innerHTML = `
      <span class="task-id">#${task.id}</span>
      <span class="task-title ${task.done ? 'done' : ''}">${escapeHtml(task.title)}</span>
      <button class="badge ${task.done ? 'done' : 'open'}" data-id="${task.id}" data-done="${task.done}">
        ${task.done ? 'done' : 'open'}
      </button>
      <button class="row-delete" data-id="${task.id}">delete</button>
    `;
    taskLog.appendChild(row);
  });

  taskLog.querySelectorAll('.badge').forEach((btn) => {
    btn.addEventListener('click', () => toggleTask(btn.dataset.id, btn.dataset.done === 'true'));
  });
  taskLog.querySelectorAll('.row-delete').forEach((btn) => {
    btn.addEventListener('click', () => deleteTask(btn.dataset.id));
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ===== API calls =====
async function loadTasks() {
  const base = getBaseUrl();
  if (!base) return;
  try {
    const res = await fetch(`${base}/api/tasks`);
    if (!res.ok) return;
    const tasks = await res.json();
    renderTasks(tasks);
  } catch (err) {
    // connection status indicator already communicates failures
  }
}

taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const base = getBaseUrl();
  if (!base) {
    urlHint.textContent = 'Set an API base URL first.';
    return;
  }

  const title = taskTitle.value.trim();
  if (!title) return;

  const submitBtn = taskForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;

  try {
    const res = await fetch(`${base}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    if (res.ok) {
      taskTitle.value = '';
      await loadTasks();
    }
  } catch (err) {
    setStatus('bad', 'unreachable');
  } finally {
    submitBtn.disabled = false;
  }
});

async function toggleTask(id, currentlyDone) {
  const base = getBaseUrl();
  try {
    await fetch(`${base}/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done: !currentlyDone }),
    });
    loadTasks();
  } catch (err) {
    setStatus('bad', 'unreachable');
  }
}

async function deleteTask(id) {
  const base = getBaseUrl();
  try {
    await fetch(`${base}/api/tasks/${id}`, { method: 'DELETE' });
    loadTasks();
  } catch (err) {
    setStatus('bad', 'unreachable');
  }
}

// ===== Echo test =====
echoBtn.addEventListener('click', async () => {
  const base = getBaseUrl();
  if (!base) {
    echoOutput.textContent = '// set an API base URL first';
    return;
  }
  echoOutput.textContent = '// sending…';
  try {
    const res = await fetch(`${base}/api/echo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ping: 'hello from Task Console', sentAt: new Date().toISOString() }),
    });
    const data = await res.json();
    echoOutput.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    echoOutput.textContent = '// request failed — check the base URL and CORS settings';
  }
});
