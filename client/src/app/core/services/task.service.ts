import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { TaskItem, TaskFilters } from '../models/task.model';
import { PagedResult } from '../models/paged-result.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private apiUrl = `${environment.apiUrl}/tasks`;

  constructor(private http: HttpClient) {}

  private buildParams(filters: Record<string, any>): HttpParams {
    return Object.entries(filters)
      .filter(([, v]) => v !== null && v !== undefined && v !== '')
      .reduce((p, [k, v]) => p.set(k, String(v)), new HttpParams());
  }

  getAll(filters: TaskFilters): Observable<PagedResult<TaskItem>> {
    return this.http.get<PagedResult<TaskItem>>(this.apiUrl, {
      params: this.buildParams(filters)
    });
  }

  create(task: { title: string; description?: string; priority: string; dueDate?: string }): Observable<string> {
    return this.http.post<string>(this.apiUrl, task);
  }

  update(id: string, task: { title: string; description?: string; priority: string; dueDate?: string }): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, task);
  }

  updateStatus(id: string, status: string): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}/status`, { status });
  }

  reorder(taskIds: string[]): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/reorder`, { taskIds });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
