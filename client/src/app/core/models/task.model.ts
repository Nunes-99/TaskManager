export interface TaskItem {
  id: string;
  title: string;
  description: string | null;
  status: 'Todo' | 'InProgress' | 'Done';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  dueDate: string | null;
  sortOrder: number;
  userId: string;
  userName: string;
  createdAt: string;
}

export interface TaskFilters {
  page?: number;
  pageSize?: number;
  status?: string;
  priority?: string;
  search?: string;
  userId?: string;
}

export interface TaskHistory {
  id: string;
  taskId: string;
  userName: string;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  changedAt: string;
}

export interface TaskComment {
  id: string;
  userName: string;
  content: string;
  createdAt: string;
}
