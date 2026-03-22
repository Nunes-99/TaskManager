import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { forkJoin } from 'rxjs';
import { TaskService } from '../../../core/services/task.service';
import { TaskHistory, TaskComment } from '../../../core/models/task.model';

interface TimelineItem {
  type: 'history' | 'comment';
  userName: string;
  date: string;
  field?: string;
  oldValue?: string | null;
  newValue?: string | null;
  content?: string;
}

@Component({
  selector: 'app-task-history-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  template: `
    <h2 mat-dialog-title>Histórico</h2>
    <mat-dialog-content>
      <div *ngIf="loading" style="display:flex;justify-content:center;padding:24px;">
        <mat-spinner diameter="36"></mat-spinner>
      </div>
      <div *ngIf="!loading && allItems.length === 0" class="empty">
        <mat-icon>history</mat-icon>
        <p>Nenhuma alteração registrada.</p>
      </div>
      <div *ngIf="!loading" class="timeline">
        <div *ngFor="let item of allItems" class="timeline-item">
          <div class="timeline-dot" [class.comment-dot]="item.type === 'comment'"></div>
          <div class="timeline-content">
            <div class="timeline-header">
              <strong>{{ item.userName }}</strong>
              <span class="timeline-date">{{ item.date | date:'dd/MM/yyyy HH:mm' }}</span>
            </div>
            <div class="timeline-body" *ngIf="item.type === 'history'">
              <span class="field-name">{{ item.field }}</span>
              <span *ngIf="item.oldValue"> de <em>{{ translateValue(item.oldValue!) }}</em></span>
              <span *ngIf="item.newValue"> para <em>{{ translateValue(item.newValue!) }}</em></span>
            </div>
            <div class="timeline-body comment-body" *ngIf="item.type === 'comment'">
              <mat-icon class="comment-icon">chat</mat-icon>
              <span>{{ item.content }}</span>
            </div>
          </div>
        </div>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Fechar</button>
    </mat-dialog-actions>
  `,
  styles: [`
    mat-dialog-content { min-width: 400px; max-height: 400px; }
    .empty { text-align: center; color: #999; padding: 24px 0; }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; opacity: 0.4; }
    .timeline { display: flex; flex-direction: column; gap: 0; }
    .timeline-item {
      display: flex; gap: 12px; padding: 10px 0;
      border-left: 2px solid #e0e0e0; margin-left: 8px; padding-left: 16px;
      position: relative;
    }
    .timeline-dot {
      position: absolute; left: -6px; top: 16px;
      width: 10px; height: 10px; border-radius: 50%;
      background: #2563eb; border: 2px solid white;
    }
    .timeline-dot.comment-dot { background: #10b981; }
    .timeline-header { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .timeline-date { font-size: 12px; color: #999; white-space: nowrap; }
    .timeline-body { font-size: 13px; color: #555; margin-top: 4px; }
    .field-name { font-weight: 500; color: #333; }
    .timeline-body em { background: #e8f0fe; padding: 2px 6px; border-radius: 4px; font-style: normal; }
    .timeline-content { flex: 1; min-width: 0; }
    .comment-body { display: flex; align-items: flex-start; gap: 6px; }
    .comment-icon { font-size: 16px; width: 16px; height: 16px; color: #10b981; margin-top: 1px; }
  `]
})
export class TaskHistoryDialogComponent implements OnInit {
  allItems: TimelineItem[] = [];
  loading = true;

  private translations: Record<string, string> = {
    'Todo': 'A Fazer', 'InProgress': 'Em Progresso', 'Done': 'Concluída',
    'Low': 'Baixa', 'Medium': 'Média', 'High': 'Alta', 'Urgent': 'Urgente'
  };

  constructor(
    @Inject(MAT_DIALOG_DATA) public taskId: string,
    private taskService: TaskService
  ) {}

  ngOnInit(): void {
    forkJoin({
      history: this.taskService.getHistory(this.taskId),
      comments: this.taskService.getComments(this.taskId)
    }).subscribe({
      next: ({ history, comments }) => {
        const historyItems: TimelineItem[] = history.map(h => ({
          type: 'history' as const,
          userName: h.userName,
          date: h.changedAt,
          field: h.field,
          oldValue: h.oldValue,
          newValue: h.newValue
        }));

        const commentItems: TimelineItem[] = comments.map(c => ({
          type: 'comment' as const,
          userName: c.userName,
          date: c.createdAt,
          content: c.content
        }));

        this.allItems = [...historyItems, ...commentItems]
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  translateValue(value: string): string {
    return this.translations[value] || value;
  }
}
