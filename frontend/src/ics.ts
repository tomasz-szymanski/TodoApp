import type { Task } from './types';

function formatIcsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

export function downloadIcs(task: Task): void {
  // Define times (default 30 min duration if no deadline, or exactly on deadline)
  let startDate = new Date();
  let endDate = new Date(startDate.getTime() + 30 * 60000); // +30 mins

  if (task.deadline) {
    startDate = new Date(task.deadline);
    // Set duration to 1 hour around the deadline
    endDate = new Date(startDate.getTime() + 60 * 60000);
  } else if (task.date) {
    // Fallback to date start of day
    startDate = new Date(task.date + 'T09:00:00');
    endDate = new Date(startDate.getTime() + 60 * 60000);
  }

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TodoApp//EN',
    'BEGIN:VEVENT',
    `UID:${task.id}-${Date.now()}@todoapp.local`,
    `DTSTAMP:${formatIcsDate(new Date())}`,
    `DTSTART:${formatIcsDate(startDate)}`,
    `DTEND:${formatIcsDate(endDate)}`,
    `SUMMARY:Task: ${task.name.replace(/,/g, '\\,')}`,
    `DESCRIPTION:${(task.description || 'No description provided.').replace(/\n/g, '\\n').replace(/,/g, '\\,')}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Task-${task.name.replace(/\W+/g, '-')}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
