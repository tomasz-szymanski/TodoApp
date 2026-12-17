import type { Task, TaskStatus } from './types';
import { createTask, deleteTask, fetchTasks, updateTaskStatus } from './api';
import { buildRow } from './render';
import { downloadIcs } from './ics';
import { initTheme } from './theme';

let taskCache: Task[] = [];

function el<T extends HTMLElement = HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Missing element #${id}`);
  return found as T;
}

const loadingEl = el('loading');
const errorEl = el('error');
const tableWrapEl = el('tableWrap');
const emptyStateEl = el('emptyState');
const tbodyEl = el<HTMLTableSectionElement>('tbody');

function showError(msg: string): void {
  errorEl.textContent = msg;
  errorEl.classList.remove('hidden');
}

async function loadTasks(): Promise<void> {
  loadingEl.classList.remove('hidden');
  tableWrapEl.classList.add('hidden');
  errorEl.classList.add('hidden');
  emptyStateEl.classList.add('hidden');
  tbodyEl.innerHTML = '';

  try {
    taskCache = await fetchTasks();

    if (taskCache.length === 0) {
      emptyStateEl.classList.remove('hidden');
    } else {
      tableWrapEl.classList.remove('hidden');
      taskCache.forEach((task, i) => {
        tbodyEl.appendChild(buildRow(task, i));
      });
    }
  } catch (err) {
    showError('Failed to load: ' + (err as Error).message);
  } finally {
    loadingEl.classList.add('hidden');
  }
}

async function handleStatusChange(id: number, status: TaskStatus): Promise<void> {
  errorEl.classList.add('hidden');
  try {
    await updateTaskStatus(id, status);
    await loadTasks();
  } catch (err) {
    showError(`Update failed: ${(err as Error).message}`);
  }
}

async function handleDelete(id: number): Promise<void> {
  errorEl.classList.add('hidden');
  try {
    await deleteTask(id);
    await loadTasks();
  } catch (err) {
    showError(`Delete failed: ${(err as Error).message}`);
  }
}

function handleIcsDownload(id: number): void {
  errorEl.classList.add('hidden');
  try {
    const task = taskCache.find(t => t.id === id);
    if (!task) throw new Error('Task not found');
    downloadIcs(task);
  } catch (err) {
    showError('Export failed: ' + (err as Error).message);
  }
}

tbodyEl.addEventListener('click', (e) => {
  const button = (e.target as HTMLElement).closest<HTMLElement>('[data-action]');
  if (!button) return;
  const id = Number(button.dataset.id);
  switch (button.dataset.action) {
    case 'complete':
      void handleStatusChange(id, 'CLOSED');
      break;
    case 'open':
      void handleStatusChange(id, 'OPEN');
      break;
    case 'progress':
      void handleStatusChange(id, 'IN_PROGRESS');
      break;
    case 'delete':
      void handleDelete(id);
      break;
    case 'ics':
      handleIcsDownload(id);
      break;
  }
});

el('refreshBtn').addEventListener('click', () => void loadTasks());

// Form interactions
const addToggle = el('addToggle');
const addWrap = el('addFormWrap');
const addForm = el<HTMLFormElement>('inlineAddForm');
const addCancel = el('inlineCancel');
const inlineMsg = el('inlineMsg');

function showMsg(type: 'error' | 'success', text: string): void {
  inlineMsg.className = `px-4 py-3 rounded-lg border text-sm font-semibold mb-2 block ${type === 'error' ? 'bg-red-50 text-red-600 border-red-200 dark:bg-red-500/10 dark:border-red-500/30' : 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/30'}`;
  inlineMsg.textContent = text;
  inlineMsg.classList.remove('hidden');
}

addToggle.addEventListener('click', () => {
  addWrap.classList.toggle('hidden');
  inlineMsg.classList.add('hidden');
  if (!addWrap.classList.contains('hidden')) {
    el<HTMLInputElement>('inlineName').focus();
  }
});

addCancel.addEventListener('click', () => {
  addWrap.classList.add('hidden');
  addForm.reset();
  inlineMsg.classList.add('hidden');
});

addForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  inlineMsg.classList.add('hidden');

  const name = el<HTMLInputElement>('inlineName').value.trim();
  const description = el<HTMLTextAreaElement>('inlineDescription').value.trim();
  const deadline = el<HTMLInputElement>('inlineDeadline').value;

  if (!name) {
    showMsg('error', 'Task name is required.');
    return;
  }

  const d = new Date();
  const payload = {
    date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
    name,
    description,
    taskStatus: 'OPEN' as const,
    ...(deadline ? { deadline: (() => {
      const [dPart, tPart] = deadline.split('T');
      return `${dPart}T${tPart || '00:00'}`;
    })() } : {})
  };

  try {
    await createTask(payload);
    addForm.reset();
    addWrap.classList.add('hidden');
    await loadTasks();
  } catch (err) {
    showMsg('error', 'Add failed: ' + (err as Error).message);
  }
});

initTheme();
void loadTasks();
