import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive,
    MatToolbarModule, MatButtonModule, MatIconModule, MatSidenavModule, MatListModule, AvatarComponent],
  template: `
    <mat-sidenav-container class="app-container">
      <mat-sidenav mode="side" opened class="sidebar">
        <div class="sidebar-header">
          <h2>TaskManager</h2>
        </div>
        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard" routerLinkActive="active">
            <mat-icon matListItemIcon>dashboard</mat-icon>
            <span matListItemTitle>Dashboard</span>
          </a>
          <a mat-list-item routerLink="/tasks" routerLinkActive="active">
            <mat-icon matListItemIcon>task_alt</mat-icon>
            <span matListItemTitle>Tarefas</span>
          </a>
          <a mat-list-item routerLink="/admin" routerLinkActive="active" *ngIf="isAdmin$ | async">
            <mat-icon matListItemIcon>admin_panel_settings</mat-icon>
            <span matListItemTitle>Admin</span>
          </a>
        </mat-nav-list>
        <div class="sidebar-footer">
          <div class="user-info" *ngIf="authService.currentUser as user">
            <app-avatar [name]="user.name" [size]="32"></app-avatar>
            <div class="user-details">
              <span class="user-name">{{ user.name }}</span>
              <span class="user-role">{{ user.role }}</span>
            </div>
          </div>
          <button mat-icon-button (click)="authService.logout()" matTooltip="Sair">
            <mat-icon>logout</mat-icon>
          </button>
        </div>
      </mat-sidenav>
      <mat-sidenav-content class="main-content">
        <router-outlet></router-outlet>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .app-container { height: 100vh; }
    .sidebar {
      width: 260px; background: #581C87; display: flex; flex-direction: column;
    }
    .sidebar-header { padding: 20px 16px; }
    .sidebar-header h2 { color: white; margin: 0; font-size: 22px; }
    mat-nav-list a { color: rgba(255,255,255,0.8); border-radius: 8px; margin: 4px 8px; }
    mat-nav-list a.active { background: rgba(255,255,255,0.15); color: white; }
    mat-nav-list a mat-icon { color: rgba(255,255,255,0.8); }
    mat-nav-list a.active mat-icon { color: white; }
    .sidebar-footer {
      margin-top: auto; padding: 16px; border-top: 1px solid rgba(255,255,255,0.1);
      display: flex; align-items: center; gap: 8px;
    }
    .user-info { display: flex; align-items: center; gap: 8px; flex: 1; }
    .user-details { display: flex; flex-direction: column; }
    .user-name { color: white; font-size: 14px; font-weight: 500; }
    .user-role { color: rgba(255,255,255,0.6); font-size: 12px; }
    .sidebar-footer button { color: rgba(255,255,255,0.8); }
    .main-content { padding: 32px; background: #FAF5FF; }
  `]
})
export class LayoutComponent {
  isAdmin$ = this.authService.isAdmin$;
  constructor(public authService: AuthService) {}
}
