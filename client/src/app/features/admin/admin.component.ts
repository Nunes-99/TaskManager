import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { LoadingSkeletonComponent } from '../../shared/components/loading-skeleton/loading-skeleton.component';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { AdminService } from '../../core/services/admin.service';
import { User } from '../../core/models/user.model';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule,
    MatSlideToggleModule, MatSnackBarModule, PageHeaderComponent,
    LoadingSkeletonComponent, AvatarComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Gerenciar Usuários" subtitle="Painel administrativo"></app-page-header>

    <app-loading-skeleton *ngIf="loading" [rows]="3" type="table"></app-loading-skeleton>

    <div class="table-container" *ngIf="!loading">
      <table mat-table [dataSource]="users" class="users-table">
        <ng-container matColumnDef="avatar">
          <th mat-header-cell *matHeaderCellDef></th>
          <td mat-cell *matCellDef="let user">
            <app-avatar [name]="user.name" [size]="36"></app-avatar>
          </td>
        </ng-container>
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Nome</th>
          <td mat-cell *matCellDef="let user">{{ user.name }}</td>
        </ng-container>
        <ng-container matColumnDef="email">
          <th mat-header-cell *matHeaderCellDef>Email</th>
          <td mat-cell *matCellDef="let user">{{ user.email }}</td>
        </ng-container>
        <ng-container matColumnDef="role">
          <th mat-header-cell *matHeaderCellDef>Role</th>
          <td mat-cell *matCellDef="let user">
            <app-status-badge [label]="user.role" [color]="user.role === 'Admin' ? 'purple' : 'blue'"></app-status-badge>
          </td>
        </ng-container>
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let user">
            <app-status-badge [label]="user.isActive ? 'Ativo' : 'Inativo'"
              [color]="user.isActive ? 'green' : 'red'"></app-status-badge>
          </td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Ações</th>
          <td mat-cell *matCellDef="let user">
            <mat-slide-toggle [checked]="user.isActive" (change)="toggleActive(user)"
              color="primary"></mat-slide-toggle>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>
    </div>
  `,
  styles: [`
    .table-container { background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
    .users-table { width: 100%; }
    td, th { padding: 12px 16px !important; }
  `]
})
export class AdminComponent implements OnInit {
  users: User[] = [];
  loading = true;
  displayedColumns = ['avatar', 'name', 'email', 'role', 'status', 'actions'];

  constructor(private adminService: AdminService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.adminService.getUsers(1, 50).subscribe({
      next: (res) => { this.users = res.items; this.loading = false; },
      error: () => this.loading = false
    });
  }

  toggleActive(user: User): void {
    this.adminService.toggleUserActive(user.id).subscribe({
      next: () => {
        this.snackBar.open('Status do usuário atualizado', 'Fechar', { duration: 2000 });
        this.loadUsers();
      },
      error: (err) => {
        this.snackBar.open(err.error?.error || 'Erro ao atualizar', 'Fechar', { duration: 3000 });
        this.loadUsers();
      }
    });
  }
}
