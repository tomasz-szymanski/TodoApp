export type TaskStatus = 'OPEN' | 'IN_PROGRESS' | 'CLOSED';

export interface Task {
  id: number;
  date: string | null;
  deadline: string | null;
  name: string;
  description: string | null;
  taskStatus: TaskStatus;
}

export interface NewTaskPayload {
  date: string;
  name: string;
  description: string;
  taskStatus: 'OPEN';
  deadline?: string;
}
