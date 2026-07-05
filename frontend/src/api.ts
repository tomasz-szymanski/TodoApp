import type { NewTaskPayload, Task, TaskStatus } from './types';

async function unwrap(res: Response): Promise<Response> {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res;
}

export async function fetchTasks(): Promise<Task[]> {
  const res = await unwrap(await fetch('/todo'));
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function createTask(payload: NewTaskPayload): Promise<Task> {
  const res = await unwrap(
    await fetch('/todo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
  );
  return res.json();
}

export async function updateTaskStatus(id: number, status: TaskStatus): Promise<void> {
  await unwrap(await fetch(`/todo/${id}/status/${status}`, { method: 'POST' }));
}

export async function deleteTask(id: number): Promise<void> {
  await unwrap(await fetch(`/todo/${id}`, { method: 'DELETE' }));
}
