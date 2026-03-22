import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TaskService } from '../../../core/services/task.service';
import { TaskComment } from '../../../core/models/task.model';

@Component({
  selector: 'app-task-comments-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatIconModule, MatButtonModule,
    MatFormFieldModule, MatInputModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <h2 mat-dialog-title>Comentários</h2>
    <mat-dialog-content>
      <div *ngIf="loading" style="display:flex;justify-content:center;padding:24px;">
        <mat-spinner diameter="36"></mat-spinner>
      </div>
      <div *ngIf="!loading && comments.length === 0 && !loading" class="empty">
        <mat-icon>chat_bubble_outline</mat-icon>
        <p>Nenhum comentário ainda.</p>
      </div>
      <div *ngIf="!loading" class="comments-list">
        <div *ngFor="let comment of comments" class="comment">
          <div class="comment-header">
            <div class="avatar">{{ comment.userName.charAt(0).toUpperCase() }}</div>
            <div>
              <strong>{{ comment.userName }}</strong>
              <span class="comment-date">{{ comment.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
            </div>
          </div>
          <p class="comment-content">{{ comment.content }}</p>
        </div>
      </div>
      <div class="new-comment">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Novo comentário</mat-label>
          <textarea matInput [(ngModel)]="newComment" rows="2" maxlength="2000"
            ></textarea>
        </mat-form-field>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Fechar</button>
      <button mat-raised-button color="primary" (click)="addComment()"
        [disabled]="!newComment.trim() || sending">
        {{ sending ? 'Enviando...' : 'Enviar' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    mat-dialog-content { min-width: 450px; max-height: 450px; }
    .empty { text-align: center; color: #999; padding: 16px 0; }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; opacity: 0.4; }
    .comments-list { display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px; }
    .comment {
      padding: 10px 12px; background: #f9f9f9; border-radius: 8px;
      border-left: 3px solid #2563eb;
    }
    .comment-header { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
    .avatar {
      width: 28px; height: 28px; border-radius: 50%; background: #2563eb; color: white;
      display: flex; align-items: center; justify-content: center;
      font-size: 13px; font-weight: 600;
    }
    .comment-date { font-size: 12px; color: #999; margin-left: 8px; }
    .comment-content { margin: 0; font-size: 14px; color: #333; white-space: pre-wrap; }
    .full-width { width: 100%; }
    .new-comment { margin-top: 8px; }
  `]
})
export class TaskCommentsDialogComponent implements OnInit {
  comments: TaskComment[] = [];
  newComment = '';
  loading = true;
  sending = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public taskId: string,
    private taskService: TaskService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadComments();
  }

  loadComments(): void {
    this.taskService.getComments(this.taskId).subscribe({
      next: (data) => { this.comments = data; this.loading = false; },
      error: () => this.loading = false
    });
  }

  addComment(): void {
    if (!this.newComment.trim() || this.sending) return;
    this.sending = true;
    this.taskService.addComment(this.taskId, this.newComment.trim()).subscribe({
      next: () => {
        this.newComment = '';
        this.sending = false;
        this.loadComments();
        this.snackBar.open('Comentário adicionado', 'Fechar', { duration: 2000 });
      },
      error: () => {
        this.sending = false;
        this.snackBar.open('Erro ao adicionar comentário', 'Fechar', { duration: 3000 });
      }
    });
  }
}
