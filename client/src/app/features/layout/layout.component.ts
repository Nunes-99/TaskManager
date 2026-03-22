import { Component, ViewChild, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Observable, Subject } from 'rxjs';
import { map, filter, takeUntil } from 'rxjs/operators';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive,
    MatToolbarModule, MatButtonModule, MatIconModule, MatSidenavModule, MatListModule, AvatarComponent],
  template: `
    <mat-toolbar class="mobile-toolbar" *ngIf="isMobile$ | async">
      <button mat-icon-button (click)="sidenav.toggle()">
        <mat-icon>menu</mat-icon>
      </button>
      <span>TaskManager</span>
    </mat-toolbar>
    <mat-sidenav-container class="app-container" [class.mobile]="isMobile$ | async">
      <mat-sidenav #sidenav class="sidebar"
        [mode]="(isMobile$ | async) ? 'over' : 'side'"
        [opened]="!(isMobile$ | async)">
        <div class="sidebar-header">
          <h2>TaskManager</h2>
        </div>
        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard" routerLinkActive="active" (click)="onNavClick()">
            <mat-icon matListItemIcon>dashboard</mat-icon>
            <span matListItemTitle>Dashboard</span>
          </a>
          <a mat-list-item routerLink="/tasks" routerLinkActive="active" (click)="onNavClick()">
            <mat-icon matListItemIcon>task_alt</mat-icon>
            <span matListItemTitle>Tarefas</span>
          </a>
          <a mat-list-item routerLink="/board" routerLinkActive="active" (click)="onNavClick()">
            <mat-icon matListItemIcon>view_kanban</mat-icon>
            <span matListItemTitle>Board</span>
          </a>
          <a mat-list-item routerLink="/admin" routerLinkActive="active" *ngIf="isAdmin$ | async" (click)="onNavClick()">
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
          <button mat-icon-button (click)="themeService.toggle()" matTooltip="Alternar tema">
            <mat-icon>{{ (themeService.isDark$ | async) ? 'light_mode' : 'dark_mode' }}</mat-icon>
          </button>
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
    .mobile-toolbar {
      background: #1B2A4A; color: white; position: fixed; top: 0; left: 0;
      right: 0; z-index: 3; height: 56px;
    }
    .mobile-toolbar span { margin-left: 8px; font-size: 20px; font-weight: 500; }
    .app-container { height: 100vh; }
    .app-container.mobile { height: calc(100vh - 56px); margin-top: 56px; }
    .sidebar {
      width: 260px; background: #1B2A4A; display: flex; flex-direction: column;
      overflow-x: hidden;
    }
    .sidebar-header { padding: 20px 16px; }
    .sidebar-header h2 { color: white !important; margin: 0; font-size: 22px; }
    mat-nav-list a { color: rgba(255,255,255,0.85) !important; border-radius: 8px; margin: 4px 8px; }
    mat-nav-list a span { color: rgba(255,255,255,0.85) !important; }
    mat-nav-list a.active { background: rgba(255,255,255,0.15); color: white !important; }
    mat-nav-list a.active span { color: white !important; }
    mat-nav-list a mat-icon { color: rgba(255,255,255,0.85) !important; }
    mat-nav-list a.active mat-icon { color: white !important; }
    .sidebar-footer {
      margin-top: auto; padding: 16px; border-top: 1px solid rgba(255,255,255,0.1);
      display: flex; align-items: center; gap: 8px;
    }
    .user-info { display: flex; align-items: center; gap: 8px; flex: 1; }
    .user-details { display: flex; flex-direction: column; }
    .user-name { color: white !important; font-size: 14px; font-weight: 500; }
    .user-role { color: rgba(255,255,255,0.6) !important; font-size: 12px; }
    .sidebar-footer button { color: rgba(255,255,255,0.85) !important; }
    .sidebar-footer button mat-icon { color: rgba(255,255,255,0.85) !important; }
    .main-content { padding: 32px; background: #f0f4f8; }

    @media (max-width: 768px) {
      .sidebar { width: 85%; }
      .main-content { padding: 16px; }
      .sidebar-header { display: none; }
    }
  `]
})
export class LayoutComponent implements OnInit, OnDestroy {
  @ViewChild('sidenav') sidenav!: MatSidenav;

  isMobile$: Observable<boolean>;
  isAdmin$ = this.authService.isAdmin$;

  private destroy$ = new Subject<void>();
  private isMobileValue = false;

  constructor(
    public authService: AuthService,
    public themeService: ThemeService,
    private breakpointObserver: BreakpointObserver,
    private router: Router
  ) {
    this.isMobile$ = this.breakpointObserver
      .observe(['(max-width: 768px)'])
      .pipe(map(result => result.matches));
  }

  ngOnInit(): void {
    this.isMobile$.pipe(takeUntil(this.destroy$)).subscribe(
      isMobile => this.isMobileValue = isMobile
    );

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      if (this.isMobileValue && this.sidenav) {
        this.sidenav.close();
      }
    });
  }

  onNavClick(): void {
    if (this.isMobileValue && this.sidenav) {
      this.sidenav.close();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
