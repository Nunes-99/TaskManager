import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, DragDropModule, transferArrayItem, moveItemInArray } from '@angular/cdk/drag-drop';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TaskService } from '../../../core/services/task.service';
import { TaskItem } from '../../../core/models/task.model';

@Component({
  selector: 'app-task-board',
  standalone: true,
  imports: [CommonModule, DragDropModule, MatCardModule, MatIconModule, MatChipsModule, MatSnackBarModule],
  template: `
    <h1 class="board-title">Quadro Kanban</h1>

    <div class="board">
      <div class="column">
        <div class="column-header todo">
          <mat-icon>pending_actions</mat-icon>
          <span>A Fazer ({{ todoTasks.length }})</span>
        </div>
        <div class="column-body"
          cdkDropList
          [cdkDropListData]="todoTasks"
          [cdkDropListConnectedTo]="[inProgressList, doneList]"
          #todoList="cdkDropList"
          (cdkDropListDropped)="onDrop($event, 'Todo')">
          <mat-card *ngFor="let task of todoTasks" class="task-card" cdkDrag>
            <div class="card-content">
              <h3 class="task-title">{{ task.title }}</h3>
              <div class="task-meta">
                <span class="priority-badge" [ngClass]="'priority-' + task.priority.toLowerCase()">
                  {{ getPriorityLabel(task.priority) }}
                </span>
                <span class="due-date" *ngIf="task.dueDate" [class.overdue]="isOverdue(task)">
                  <mat-icon>event</mat-icon>
                  {{ task.dueDate | date:'dd/MM/yyyy' }}
                </span>
              </div>
            </div>
          </mat-card>
        </div>
      </div>

      <div class="column">
        <div class="column-header in-progress">
          <mat-icon>autorenew</mat-icon>
          <span>Em Progresso ({{ inProgressTasks.length }})</span>
        </div>
        <div class="column-body"
          cdkDropList
          [cdkDropListData]="inProgressTasks"
          [cdkDropListConnectedTo]="[todoList, doneList]"
          #inProgressList="cdkDropList"
          (cdkDropListDropped)="onDrop($event, 'InProgress')">
          <mat-card *ngFor="let task of inProgressTasks" class="task-card" cdkDrag>
            <div class="card-content">
              <h3 class="task-title">{{ task.title }}</h3>
              <div class="task-meta">
                <span class="priority-badge" [ngClass]="'priority-' + task.priority.toLowerCase()">
                  {{ getPriorityLabel(task.priority) }}
                </span>
                <span class="due-date" *ngIf="task.dueDate" [class.overdue]="isOverdue(task)">
                  <mat-icon>event</mat-icon>
                  {{ task.dueDate | date:'dd/MM/yyyy' }}
                </span>
              </div>
            </div>
          </mat-card>
        </div>
      </div>

      <div class="column">
        <div class="column-header done">
          <mat-icon>check_circle</mat-icon>
          <span>Concluída ({{ doneTasks.length }})</span>
        </div>
        <div class="column-body"
          cdkDropList
          [cdkDropListData]="doneTasks"
          [cdkDropListConnectedTo]="[todoList, inProgressList]"
          #doneList="cdkDropList"
          (cdkDropListDropped)="onDrop($event, 'Done')">
          <mat-card *ngFor="let task of doneTasks" class="task-card" cdkDrag>
            <div class="card-content">
              <h3 class="task-title">{{ task.title }}</h3>
              <div class="task-meta">
                <span class="priority-badge" [ngClass]="'priority-' + task.priority.toLowerCase()">
                  {{ getPriorityLabel(task.priority) }}
                </span>
                <span class="due-date" *ngIf="task.dueDate">
                  <mat-icon>event</mat-icon>
                  {{ task.dueDate | date:'dd/MM/yyyy' }}
                </span>
              </div>
            </div>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .board-title {
      font-size: 24px; font-weight: 600; color: #1e1b4b; margin: 0 0 24px 0;
    }

    .board {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      height: calc(100vh - 140px);
    }

    .column {
      display: flex;
      flex-direction: column;
      background: #e8f0fe;
      border-radius: 12px;
      overflow: hidden;
    }

    .column-header {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 14px 16px;
      font-weight: 600;
      font-size: 15px;
      color: white;
    }

    .column-header.todo { background: #f59e0b; }
    .column-header.in-progress { background: #3b82f6; }
    .column-header.done { background: #10b981; }

    .column-body {
      flex: 1;
      overflow-y: auto;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-height: 60px;
    }

    .task-card {
      border-radius: 10px;
      cursor: grab;
      transition: box-shadow 0.2s;
    }

    .task-card:hover {
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }

    .card-content {
      padding: 4px 8px;
    }

    .task-title {
      margin: 0 0 8px 0;
      font-size: 14px;
      font-weight: 500;
      color: #1e1b4b;
    }

    .task-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .priority-badge {
      font-size: 11px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 12px;
      text-transform: uppercase;
    }

    .priority-low { background: #d1fae5; color: #065f46; }
    .priority-medium { background: #dbeafe; color: #1e40af; }
    .priority-high { background: #fef3c7; color: #92400e; }
    .priority-urgent { background: #fee2e2; color: #991b1b; }

    .due-date {
      display: flex;
      align-items: center;
      gap: 3px;
      font-size: 12px;
      color: #666;
    }

    .due-date mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }

    .due-date.overdue { color: #ef4444; }

    .cdk-drag-preview {
      box-shadow: 0 8px 24px rgba(0,0,0,0.15);
      border-radius: 10px;
    }

    .cdk-drag-placeholder {
      opacity: 0.3;
    }

    .cdk-drop-list-dragging .task-card:not(.cdk-drag-placeholder) {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }

    @media (max-width: 768px) {
      .board {
        grid-template-columns: 1fr;
        height: auto;
      }
      .column-body {
        max-height: 300px;
      }
    }
  `]
})
export class TaskBoardComponent implements OnInit {
  todoTasks: TaskItem[] = [];
  inProgressTasks: TaskItem[] = [];
  doneTasks: TaskItem[] = [];

  constructor(
    private taskService: TaskService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.taskService.getAll({ page: 1, pageSize: 100 }).subscribe({
      next: (res) => {
        this.todoTasks = res.items.filter(t => t.status === 'Todo');
        this.inProgressTasks = res.items.filter(t => t.status === 'InProgress');
        this.doneTasks = res.items.filter(t => t.status === 'Done');
      }
    });
  }

  onDrop(event: CdkDragDrop<TaskItem[]>, newStatus: string): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      const task = event.previousContainer.data[event.previousIndex];
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
      this.taskService.updateStatus(task.id, newStatus).subscribe({
        next: () => {
          task.status = newStatus as TaskItem['status'];
          this.snackBar.open('Status atualizado', 'Fechar', { duration: 2000 });
        },
        error: () => {
          this.snackBar.open('Erro ao atualizar status', 'Fechar', { duration: 3000 });
          this.loadTasks();
        }
      });
    }
  }

  isOverdue(task: TaskItem): boolean {
    return !!task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Done';
  }

  getPriorityLabel(priority: string): string {
    const map: Record<string, string> = {
      'Low': 'Baixa',
      'Medium': 'Média',
      'High': 'Alta',
      'Urgent': 'Urgente'
    };
    return map[priority] || priority;
  }
}
