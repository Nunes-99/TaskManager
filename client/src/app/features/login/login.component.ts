import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatCardModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatIconModule, MatSnackBarModule],
  template: `
    <div class="login-container" [class.dark]="themeService.isDark$ | async">
      <mat-card class="login-card">
        <mat-card-header>
          <mat-card-title>TaskManager</mat-card-title>
          <mat-card-subtitle>Faça login para continuar</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <form (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput type="email" [(ngModel)]="email" name="email" required>
              <mat-icon matPrefix>email</mat-icon>
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Senha</mat-label>
              <input matInput [type]="hidePassword ? 'password' : 'text'" [(ngModel)]="password" name="password" required>
              <mat-icon matPrefix>lock</mat-icon>
              <button mat-icon-button matSuffix type="button" (click)="hidePassword = !hidePassword">
                <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
            </mat-form-field>
            <button mat-raised-button color="primary" class="full-width login-btn" type="submit" [disabled]="loading">
              {{ loading ? 'Entrando...' : 'Entrar' }}
            </button>
          </form>
          <div class="demo-credentials">
            <p><strong>Demo:</strong></p>
            <p>Admin: admin&#64;demo.com / Admin&#64;123</p>
            <p>User: user&#64;demo.com / User&#64;123</p>
          </div>
          <p class="forgot-link">
            <a routerLink="/forgot-password">Esqueci minha senha</a>
          </p>
          <p class="register-link">
            Não tem conta? <a routerLink="/register">Registre-se</a>
          </p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex; justify-content: center; align-items: center;
      min-height: 100vh; background: #f0f4f8;
    }
    .login-card { max-width: 400px; width: 100%; padding: 24px; border-radius: 16px; }
    mat-card-header { justify-content: center; margin-bottom: 24px; }
    mat-card-title { font-size: 28px !important; color: #1B2A4A; }
    mat-card-subtitle { text-align: center; }
    .full-width { width: 100%; }
    .login-btn { height: 48px; font-size: 16px; }
    .demo-credentials {
      margin-top: 16px; padding: 12px; background: #e8f0fe;
      border-radius: 8px; font-size: 13px;
    }
    .demo-credentials p { margin: 4px 0; }
    .forgot-link { text-align: right; margin-top: -8px; margin-bottom: 16px; }
    .forgot-link a { color: #1B2A4A; font-size: 13px; text-decoration: none; }
    .register-link { text-align: center; margin-top: 16px; }
    .register-link a { color: #1B2A4A; font-weight: 500; text-decoration: none; }

    /* Dark mode */
    .login-container.dark {
      background: #0f0f1a;
    }
    .dark .login-card {
      background: #1e1e32 !important;
    }
    .dark mat-card-title {
      color: #ffffff !important;
    }
    .dark mat-card-subtitle {
      color: #a0a0b8 !important;
    }
    .dark .demo-credentials {
      background: rgba(37, 99, 235, 0.12);
      color: #b0b0c8;
    }
    .dark .demo-credentials p,
    .dark .demo-credentials strong {
      color: #b0b0c8;
    }
    .dark .forgot-link a,
    .dark .register-link a {
      color: #60a5fa;
    }
    .dark .register-link {
      color: #a0a0b8;
    }
    .dark .mat-mdc-form-field .mat-mdc-input-element,
    .dark .mat-mdc-form-field input,
    .dark .mat-mdc-form-field textarea {
      color: #e0e0e0 !important;
    }
    .dark .mat-mdc-form-field .mdc-floating-label {
      color: rgba(255,255,255,0.6) !important;
    }
    .dark .mat-mdc-form-field .mdc-notched-outline__leading,
    .dark .mat-mdc-form-field .mdc-notched-outline__notch,
    .dark .mat-mdc-form-field .mdc-notched-outline__trailing {
      border-color: rgba(255,255,255,0.25) !important;
    }
    .dark .mat-icon {
      color: #a0a0b8 !important;
    }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  hidePassword = true;
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar,
    public themeService: ThemeService
  ) {}

  onSubmit(): void {
    this.loading = true;
    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.snackBar.open(err.error?.error || 'Erro ao fazer login', 'Fechar', { duration: 3000 });
      }
    });
  }
}
