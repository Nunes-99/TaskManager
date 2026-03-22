import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TaskService } from '../../../core/services/task.service';
import { AuthService } from '../../../core/services/auth.service';
import { AdminService } from '../../../core/services/admin.service';
import { TaskItem } from '../../../core/models/task.model';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-task-form-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatDatepickerModule, MatNativeDateModule, MatSnackBarModule],
  template: `
    <h2 mat-dialog-title>{{ isEdit ? 'Editar Tarefa' : 'Nova Tarefa' }}</h2>
    <mat-dialog-content style="padding-top: 8px;">
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Título</mat-label>
        <input matInput [(ngModel)]="title" required maxlength="200">
      </mat-form-field>
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Descrição</mat-label>
        <textarea matInput [(ngModel)]="description" rows="3"></textarea>
      </mat-form-field>
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Prioridade</mat-label>
        <mat-select [(ngModel)]="priority">
          <mat-option value="Low">Baixa</mat-option>
          <mat-option value="Medium">Média</mat-option>
          <mat-option value="High">Alta</mat-option>
          <mat-option value="Urgent">Urgente</mat-option>
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Data de Vencimento</mat-label>
        <input matInput [matDatepicker]="picker" [(ngModel)]="dueDate">
        <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
        <mat-datepicker #picker></mat-datepicker>
      </mat-form-field>
      <mat-form-field appearance="outline" class="full-width" *ngIf="isAdmin">
        <mat-label>Responsável</mat-label>
        <mat-select [(ngModel)]="assignedUserId">
          <mat-option *ngFor="let u of users" [value]="u.id">{{ u.name }} ({{ u.email }})</mat-option>
        </mat-select>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancelar</button>
      <button mat-raised-button color="primary" (click)="save()" [disabled]="!title || saving">
        {{ saving ? 'Salvando...' : 'Salvar' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`.full-width { width: 100%; }`]
})
export class TaskFormDialogComponent implements OnInit {
  title = '';
  description = '';
  priority = 'Medium';
  dueDate: Date | null = null;
  assignedUserId: string | null = null;
  isEdit = false;
  saving = false;
  isAdmin = false;
  users: User[] = [];

  constructor(
    public dialogRef: MatDialogRef<TaskFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: TaskItem | null,
    private taskService: TaskService,
    private authService: AuthService,
    private adminService: AdminService,
    private snackBar: MatSnackBar
  ) {
    this.isAdmin = this.authService.currentUser?.role === 'Admin';
    if (data) {
      this.isEdit = true;
      this.title = data.title;
      this.description = data.description || '';
      this.priority = data.priority;
      this.dueDate = data.dueDate ? new Date(data.dueDate) : null;
      this.assignedUserId = data.userId || null;
    }
  }

  ngOnInit(): void {
    if (this.isAdmin) {
      this.adminService.getUsers(1, 100).subscribe({
        next: (res) => {
          this.users = res.items.filter(u => u.isActive);
          if (!this.assignedUserId && this.authService.currentUser) {
            this.assignedUserId = this.authService.currentUser.id;
          }
        }
      });
    }
  }

  save(): void {
    this.saving = true;
    let dueDateIso: string | undefined;
    if (this.dueDate instanceof Date && !isNaN(this.dueDate.getTime())) {
      dueDateIso = this.dueDate.toISOString();
    }
    const payload: any = {
      title: this.title,
      description: this.description || undefined,
      priority: this.priority,
      dueDate: dueDateIso
    };

    if (this.isAdmin && this.assignedUserId) {
      payload.assignedUserId = this.assignedUserId;
    }

    const onSuccess = () => {
      this.snackBar.open(this.isEdit ? 'Tarefa atualizada' : 'Tarefa criada', 'Fechar', { duration: 2000 });
      this.dialogRef.close(true);
    };
    const onError = (err: any) => {
      this.saving = false;
      this.snackBar.open(err.error?.error || 'Erro ao salvar', 'Fechar', { duration: 3000 });
    };

    if (this.isEdit) {
      this.taskService.update(this.data!.id, payload).subscribe({ next: onSuccess, error: onError });
    } else {
      this.taskService.create(payload).subscribe({ next: () => onSuccess(), error: onError });
    }
  }
}
