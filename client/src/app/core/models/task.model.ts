export interface TaskItem {
  id: string;
  title: string;
  description: string | null;
  status: 'Todo' | 'InProgress' | 'Done';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  dueDate: string | null;
  sortOrder: number;
  createdAt: string;
}

export interface TaskFilters {
  page?: number;
  pageSize?: number;
  status?: string;
  priority?: string;
}
