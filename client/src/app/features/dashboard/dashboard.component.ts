import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { LoadingSkeletonComponent } from '../../shared/components/loading-skeleton/loading-skeleton.component';
import { TaskService } from '../../core/services/task.service';
import { AuthService } from '../../core/services/auth.service';
import { TaskItem } from '../../core/models/task.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, PageHeaderComponent, LoadingSkeletonComponent],
  template: `
    <app-page-header title="Dashboard" [subtitle]="'Bem-vindo, ' + (authService.currentUser?.name || '')"></app-page-header>

    <app-loading-skeleton *ngIf="loading" [rows]="3" type="card"></app-loading-skeleton>

    <div class="stats-grid" *ngIf="!loading">
      <mat-card class="stat-card todo">
        <mat-icon>pending_actions</mat-icon>
        <div class="stat-info">
          <span class="stat-value">{{ todoCount }}</span>
          <span class="stat-label">A Fazer</span>
        </div>
      </mat-card>
      <mat-card class="stat-card progress">
        <mat-icon>autorenew</mat-icon>
        <div class="stat-info">
          <span class="stat-value">{{ inProgressCount }}</span>
          <span class="stat-label">Em Progresso</span>
        </div>
      </mat-card>
      <mat-card class="stat-card done">
        <mat-icon>check_circle</mat-icon>
        <div class="stat-info">
          <span class="stat-value">{{ doneCount }}</span>
          <span class="stat-label">Concluídas</span>
        </div>
      </mat-card>
    </div>

    <div class="cards-row" *ngIf="!loading">
      <mat-card class="priority-card">
        <mat-card-header><mat-card-title>Por Prioridade</mat-card-title></mat-card-header>
        <mat-card-content>
          <div class="priority-item" *ngFor="let p of priorityCounts">
            <span class="priority-dot" [style.backgroundColor]="p.color"></span>
            <span class="priority-name">{{ p.name }}</span>
            <span class="priority-count">{{ p.count }}</span>
          </div>
        </mat-card-content>
      </mat-card>

      <mat-card class="due-card">
        <mat-card-header><mat-card-title>Vencendo em Breve</mat-card-title></mat-card-header>
        <mat-card-content>
          <div class="due-item" *ngFor="let t of upcomingTasks">
            <span class="due-title">{{ t.title }}</span>
            <span class="due-date" [class.overdue]="isOverdue(t)">
              {{ t.dueDate | date:'dd/MM/yyyy' }}
            </span>
          </div>
          <p *ngIf="upcomingTasks.length === 0" class="no-items">Nenhuma tarefa com prazo definido</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .stats-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px; margin-bottom: 24px;
    }
    .stat-card {
      display: flex; align-items: center; padding: 24px; border-radius: 12px; gap: 16px;
    }
    .stat-card mat-icon { font-size: 40px; width: 40px; height: 40px; }
    .stat-card.todo mat-icon { color: #f59e0b; }
    .stat-card.progress mat-icon { color: #3b82f6; }
    .stat-card.done mat-icon { color: #10b981; }
    .stat-info { display: flex; flex-direction: column; }
    .stat-value { font-size: 28px; font-weight: 700; color: #1e1e1e; }
    .stat-label { font-size: 14px; color: #666; }
    .cards-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    @media (max-width: 768px) { .cards-row { grid-template-columns: 1fr; } }
    .priority-card, .due-card { border-radius: 12px; }
    .priority-item, .due-item {
      display: flex; align-items: center; padding: 8px 0;
      border-bottom: 1px solid #f0f0f0; gap: 8px;
    }
    .priority-dot { width: 10px; height: 10px; border-radius: 50%; }
    .priority-name { flex: 1; }
    .priority-count { font-weight: 600; }
    .due-title { flex: 1; }
    .due-date { font-size: 13px; color: #666; }
    .due-date.overdue { color: #ef4444; font-weight: 500; }
    .no-items { color: #999; text-align: center; padding: 16px; }
  `]
})
export class DashboardComponent implements OnInit {
  loading = true;
  tasks: TaskItem[] = [];
  todoCount = 0;
  inProgressCount = 0;
  doneCount = 0;
  priorityCounts: { name: string; count: number; color: string }[] = [];
  upcomingTasks: TaskItem[] = [];

  constructor(private taskService: TaskService, public authService: AuthService) {}

  ngOnInit(): void {
    this.taskService.getAll({ page: 1, pageSize: 100 }).subscribe({
      next: (res) => {
        this.tasks = res.items;
        this.todoCount = this.tasks.filter(t => t.status === 'Todo').length;
        this.inProgressCount = this.tasks.filter(t => t.status === 'InProgress').length;
        this.doneCount = this.tasks.filter(t => t.status === 'Done').length;
        this.priorityCounts = [
          { name: 'Urgente', count: this.tasks.filter(t => t.priority === 'Urgent').length, color: '#ef4444' },
          { name: 'Alta', count: this.tasks.filter(t => t.priority === 'High').length, color: '#f59e0b' },
          { name: 'Média', count: this.tasks.filter(t => t.priority === 'Medium').length, color: '#3b82f6' },
          { name: 'Baixa', count: this.tasks.filter(t => t.priority === 'Low').length, color: '#10b981' },
        ];
        this.upcomingTasks = this.tasks
          .filter(t => t.dueDate && t.status !== 'Done')
          .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
          .slice(0, 5);
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  isOverdue(task: TaskItem): boolean {
    return !!task.dueDate && new Date(task.dueDate) < new Date();
  }
}
