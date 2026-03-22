import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatMenuModule } from '@angular/material/menu';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { LoadingSkeletonComponent } from '../../shared/components/loading-skeleton/loading-skeleton.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { TaskFormDialogComponent } from './task-form-dialog/task-form-dialog.component';
import { TaskHistoryDialogComponent } from './task-history-dialog/task-history-dialog.component';
import { TaskCommentsDialogComponent } from './task-comments-dialog/task-comments-dialog.component';
import { TaskService } from '../../core/services/task.service';
import { AuthService } from '../../core/services/auth.service';
import { AdminService } from '../../core/services/admin.service';
import { TaskItem } from '../../core/models/task.model';
import { User } from '../../core/models/user.model';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule, MatCardModule, MatIconModule,
    MatButtonModule, MatSelectModule, MatFormFieldModule, MatInputModule, MatDialogModule,
    MatSnackBarModule, MatMenuModule, MatChipsModule, MatDividerModule, PageHeaderComponent,
    StatusBadgeComponent, EmptyStateComponent, LoadingSkeletonComponent],
  template: `
    <app-page-header title="Minhas Tarefas" actionLabel="Nova Tarefa" (actionClick)="openTaskDialog()">
      <mat-form-field appearance="outline" class="filter-field search-field">
        <mat-label>Buscar</mat-label>
        <input matInput [(ngModel)]="searchText" (ngModelChange)="onSearchChange($event)" placeholder="Buscar tarefas...">
        <mat-icon matSuffix>search</mat-icon>
      </mat-form-field>
      <mat-form-field appearance="outline" class="filter-field">
        <mat-label>Status</mat-label>
        <mat-select [(ngModel)]="filterStatus" (selectionChange)="loadTasks()">
          <mat-option value="">Todos</mat-option>
          <mat-option value="Todo">A Fazer</mat-option>
          <mat-option value="InProgress">Em Progresso</mat-option>
          <mat-option value="Done">Concluídas</mat-option>
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline" class="filter-field">
        <mat-label>Prioridade</mat-label>
        <mat-select [(ngModel)]="filterPriority" (selectionChange)="loadTasks()">
          <mat-option value="">Todas</mat-option>
          <mat-option value="Low">Baixa</mat-option>
          <mat-option value="Medium">Média</mat-option>
          <mat-option value="High">Alta</mat-option>
          <mat-option value="Urgent">Urgente</mat-option>
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline" class="filter-field" *ngIf="isAdmin">
        <mat-label>Responsável</mat-label>
        <mat-select [(ngModel)]="filterUserId" (selectionChange)="loadTasks()">
          <mat-option value="">Todos</mat-option>
          <mat-option *ngFor="let user of users" [value]="user.id">{{ user.name }}</mat-option>
        </mat-select>
      </mat-form-field>
    </app-page-header>

    <app-loading-skeleton *ngIf="loading" [rows]="4" type="card"></app-loading-skeleton>

    <app-empty-state *ngIf="!loading && tasks.length === 0"
      icon="task_alt" title="Nenhuma tarefa encontrada"
      subtitle="Crie sua primeira tarefa clicando em 'Nova Tarefa'">
    </app-empty-state>

    <div class="tasks-list" cdkDropList (cdkDropListDropped)="onDrop($event)" [cdkDropListDisabled]="hasFilters">
      <mat-card *ngFor="let task of tasks" class="task-card" cdkDrag
        [class.priority-low]="task.priority === 'Low'"
        [class.priority-medium]="task.priority === 'Medium'"
        [class.priority-high]="task.priority === 'High'"
        [class.priority-urgent]="task.priority === 'Urgent'">
        <div class="task-content">
          <div class="task-header">
            <h3>{{ task.title }}</h3>
            <button mat-icon-button [matMenuTriggerFor]="menu">
              <mat-icon>more_vert</mat-icon>
            </button>
            <mat-menu #menu="matMenu">
              <button mat-menu-item (click)="openTaskDialog(task)">
                <mat-icon>edit</mat-icon> Editar
              </button>
              <button mat-menu-item (click)="openComments(task)">
                <mat-icon>chat</mat-icon> Comentários
              </button>
              <button mat-menu-item (click)="openHistory(task)">
                <mat-icon>history</mat-icon> Histórico
              </button>
              <mat-divider></mat-divider>
              <button mat-menu-item (click)="changeStatus(task, 'Todo')" *ngIf="task.status !== 'Todo'">
                <mat-icon>pending_actions</mat-icon> A Fazer
              </button>
              <button mat-menu-item (click)="changeStatus(task, 'InProgress')" *ngIf="task.status !== 'InProgress'">
                <mat-icon>autorenew</mat-icon> Em Progresso
              </button>
              <button mat-menu-item (click)="changeStatus(task, 'Done')" *ngIf="task.status !== 'Done'">
                <mat-icon>check_circle</mat-icon> Concluída
              </button>
              <mat-divider></mat-divider>
              <button mat-menu-item (click)="deleteTask(task)" class="delete-action">
                <mat-icon color="warn">delete</mat-icon> Excluir
              </button>
            </mat-menu>
          </div>
          <p class="task-description" *ngIf="task.description">{{ task.description }}</p>
          <div class="task-footer">
            <app-status-badge [label]="getStatusLabel(task.status)" [color]="getStatusColor(task.status)"></app-status-badge>
            <span class="task-owner" *ngIf="isAdmin">
              <mat-icon>person</mat-icon> {{ task.userName }}
            </span>
            <span class="task-date" *ngIf="task.dueDate"
              [class.overdue]="isOverdue(task)">
              <mat-icon>event</mat-icon> {{ task.dueDate | date:'dd/MM/yyyy' }}
            </span>
          </div>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    .filter-field { width: 140px; }
    .search-field { width: 200px; }
    .tasks-list { display: flex; flex-direction: column; gap: 12px; }
    .task-card {
      border-radius: 12px; border-left: 4px solid; cursor: grab;
      transition: box-shadow 0.2s;
    }
    .task-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
    .task-card.priority-low { border-left-color: #10b981; }
    .task-card.priority-medium { border-left-color: #3b82f6; }
    .task-card.priority-high { border-left-color: #f59e0b; }
    .task-card.priority-urgent { border-left-color: #ef4444; }
    .task-content { padding: 4px 8px; }
    .task-header { display: flex; align-items: center; justify-content: space-between; }
    .task-header h3 { margin: 0; font-size: 16px; }
    .task-description { color: #666; font-size: 14px; margin: 4px 0 8px; }
    .task-footer { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .task-date { display: flex; align-items: center; gap: 4px; font-size: 13px; color: #666; }
    .task-date mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .task-date.overdue { color: #ef4444; }
    .task-owner { display: flex; align-items: center; gap: 4px; font-size: 13px; color: #2563eb; }
    .task-owner mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .cdk-drag-preview { box-shadow: 0 8px 24px rgba(0,0,0,0.15); border-radius: 12px; }
    .cdk-drag-placeholder { opacity: 0.3; }
  `]
})
export class TasksComponent implements OnInit, OnDestroy {
  tasks: TaskItem[] = [];
  loading = true;
  filterStatus = '';
  filterPriority = '';
  searchText = '';
  filterUserId = '';
  isAdmin = false;
  users: User[] = [];

  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor(
    private taskService: TaskService,
    public authService: AuthService,
    private adminService: AdminService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.isAdmin = this.authService.currentUser?.role === 'Admin';
  }

  get hasFilters(): boolean {
    return !!this.filterStatus || !!this.filterPriority || !!this.searchText || !!this.filterUserId;
  }

  ngOnInit(): void {
    this.searchSubject.pipe(
      debounceTime(300)
    ).subscribe(() => {
      this.loadTasks();
    });

    if (this.isAdmin) {
      this.adminService.getUsers(1, 100).subscribe({
        next: (res) => { this.users = res.items; }
      });
    }

    this.loadTasks();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.searchSubject.complete();
  }

  onSearchChange(value: string): void {
    this.searchSubject.next(value);
  }

  loadTasks(): void {
    this.loading = true;
    this.taskService.getAll({
      page: 1, pageSize: 50,
      status: this.filterStatus || undefined,
      priority: this.filterPriority || undefined,
      search: this.searchText || undefined,
      userId: this.filterUserId || undefined
    }).subscribe({
      next: (res) => { this.tasks = res.items; this.loading = false; },
      error: () => this.loading = false
    });
  }

  openTaskDialog(task?: TaskItem): void {
    const dialogRef = this.dialog.open(TaskFormDialogComponent, {
      width: '500px',
      data: task || null
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadTasks();
    });
  }

  openHistory(task: TaskItem): void {
    this.dialog.open(TaskHistoryDialogComponent, {
      width: '550px',
      data: task.id
    });
  }

  openComments(task: TaskItem): void {
    this.dialog.open(TaskCommentsDialogComponent, {
      width: '550px',
      data: task.id
    });
  }

  changeStatus(task: TaskItem, status: string): void {
    this.taskService.updateStatus(task.id, status).subscribe({
      next: () => {
        this.snackBar.open('Status atualizado', 'Fechar', { duration: 2000 });
        this.loadTasks();
      }
    });
  }

  deleteTask(task: TaskItem): void {
    const isAdmin = this.authService.currentUser?.role === 'Admin';
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Excluir Tarefa',
        message: isAdmin
          ? 'Exclusão permanente (admin). Deseja continuar?'
          : 'A tarefa será movida para a lixeira. Continuar?',
        confirmText: 'Excluir',
        isDestructive: isAdmin
      }
    });
    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.taskService.delete(task.id).subscribe({
          next: () => {
            this.snackBar.open('Tarefa excluída', 'Fechar', { duration: 2000 });
            this.loadTasks();
          }
        });
      }
    });
  }

  onDrop(event: CdkDragDrop<TaskItem[]>): void {
    moveItemInArray(this.tasks, event.previousIndex, event.currentIndex);
    const taskIds = this.tasks.map(t => t.id);
    this.taskService.reorder(taskIds).subscribe();
  }

  isOverdue(task: TaskItem): boolean {
    return !!task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Done';
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = { 'Todo': 'A Fazer', 'InProgress': 'Em Progresso', 'Done': 'Concluída' };
    return map[status] || status;
  }

  getStatusColor(status: string): 'green' | 'blue' | 'orange' {
    const map: Record<string, any> = { 'Todo': 'orange', 'InProgress': 'blue', 'Done': 'green' };
    return map[status] || 'gray';
  }
}
