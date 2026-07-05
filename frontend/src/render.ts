import type { Task } from './types';

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function linkify(text: string | null | undefined): string {
  if (!text) return '-';
  const urlPattern = /\b(https?:\/\/[-A-Z0-9+&@#/%?=~_|!:,.;]*[-A-Z0-9+&@#/%=~_|])/ig;
  const parts: string[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = urlPattern.exec(text)) !== null) {
    parts.push(escapeHtml(text.slice(lastIndex, match.index)));
    const safeUrl = encodeURI(match[1]);
    parts.push(
      `<br><a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="text-cyan-500 hover:text-cyan-400 underline decoration-cyan-500/30 underline-offset-4 transition-all hover:decoration-cyan-500 font-bold">${escapeHtml(match[1])}</a>`
    );
    lastIndex = match.index + match[0].length;
  }
  parts.push(escapeHtml(text.slice(lastIndex)));
  return parts.join('') || '-';
}

interface DeadlineInfo {
  isUrgent: boolean;
  html: string;
}

function renderDeadline(task: Task): DeadlineInfo {
  if (!task.deadline) {
    return { isUrgent: false, html: '<span class="text-slate-400">-</span>' };
  }

  const deadlineDate = new Date(task.deadline);
  const now = new Date();
  const timeDiff = deadlineDate.getTime() - now.getTime();
  // Check if deadline is in the future AND strictly within 24 hours
  const isUrgent = timeDiff > 0 && timeDiff <= (24 * 60 * 60 * 1000) && task.taskStatus !== 'CLOSED';

  const dateStr = task.deadline.split('T')[0];
  const hh = String(deadlineDate.getHours()).padStart(2, '0');
  const mm = String(deadlineDate.getMinutes()).padStart(2, '0');

  const html = isUrgent
    ? `<div class="flex items-center gap-1.5 font-bold text-red-600 dark:text-red-400">
        <svg class="w-5 h-5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        ${dateStr} <span class="text-xs text-red-500">${hh}:${mm}</span></div>`
    : `<div class="flex items-center gap-1.5"><svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>${dateStr} <span class="text-xs text-slate-500">${hh}:${mm}</span></div>`;

  return { isUrgent, html };
}

function statusActionButton(task: Task): string {
  switch (task.taskStatus) {
    case 'CLOSED':
      return `<button class="text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300 font-bold bg-cyan-50 hover:bg-cyan-100 dark:bg-cyan-500/10 dark:hover:bg-cyan-500/20 px-3 py-1.5 rounded-lg transition-colors text-sm" data-action="open" data-id="${task.id}">Open</button>`;
    case 'OPEN':
      return `<button class="text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300 font-bold bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/10 dark:hover:bg-amber-500/20 px-3 py-1.5 rounded-lg transition-colors text-sm" data-action="progress" data-id="${task.id}">Start</button>`;
    default:
      return `<button class="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 font-bold bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 px-3 py-1.5 rounded-lg transition-colors text-sm" data-action="complete" data-id="${task.id}">Done</button>`;
  }
}

export function buildRow(task: Task, index: number): HTMLTableRowElement {
  const { isUrgent, html: deadlineHtml } = renderDeadline(task);

  const tr = document.createElement('tr');
  let rowClasses = 'transition-colors animate-slideDown';
  rowClasses += isUrgent
    ? ' bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 border-l-4 border-l-red-500'
    : ' hover:bg-slate-50 dark:hover:bg-slate-800/50';
  tr.className = rowClasses;
  tr.style.animationDelay = `${index * 0.05}s`;
  tr.style.opacity = '0';

  const status = task.taskStatus || 'UNKNOWN';

  tr.innerHTML = `
    <td class="p-4 align-top whitespace-nowrap">
      <div class="font-semibold ${isUrgent ? 'text-red-700 dark:text-red-400' : 'text-slate-700 dark:text-slate-300'}">${task.date || '-'}</div>
    </td>
    <td class="p-4 align-top whitespace-nowrap">${deadlineHtml}</td>
    <td class="p-4 align-top">
      <div class="font-bold text-slate-900 dark:text-slate-100 whitespace-normal">${escapeHtml(task.name || '')}</div>
    </td>
    <td class="p-4 align-top hidden md:table-cell whitespace-normal ${isUrgent ? 'text-red-600/80 dark:text-red-400/80 font-medium' : 'text-slate-500 dark:text-slate-400'}">
      ${linkify(task.description)}
    </td>
    <td class="p-4 align-top text-center whitespace-nowrap">
      <span class="status ${status}">${status}</span>
    </td>
    <td class="p-4 align-top text-center whitespace-nowrap">
      <div class="flex items-center justify-center gap-2">
        <button class="p-1.5 text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors" title="Add to Calendar" data-action="ics" data-id="${task.id}">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
        </button>
        ${statusActionButton(task)}
        <button class="p-1.5 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors" title="Delete" data-action="delete" data-id="${task.id}">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
        </button>
      </div>
    </td>
  `;

  return tr;
}
