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
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatCardModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatIconModule, MatSnackBarModule, MatProgressBarModule],
  template: `
    <div class="register-container" [class.dark]="themeService.isDark$ | async">
      <mat-card class="register-card">
        <mat-card-header>
          <mat-card-title>Criar Conta</mat-card-title>
          <mat-card-subtitle>Preencha os dados abaixo</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <form (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Nome</mat-label>
              <input matInput [(ngModel)]="name" name="name" required>
              <mat-icon matPrefix>person</mat-icon>
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput type="email" [(ngModel)]="email" name="email" required>
              <mat-icon matPrefix>email</mat-icon>
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Senha</mat-label>
              <input matInput [type]="hidePassword ? 'password' : 'text'"
                [(ngModel)]="password" name="password" required (ngModelChange)="updateStrength()">
              <mat-icon matPrefix>lock</mat-icon>
            </mat-form-field>
            <mat-progress-bar [value]="passwordStrength" [color]="strengthColor" mode="determinate"></mat-progress-bar>
            <p class="strength-label">{{ strengthLabel }}</p>
            <button mat-raised-button color="primary" class="full-width" type="submit" [disabled]="loading">
              {{ loading ? 'Criando...' : 'Criar Conta' }}
            </button>
          </form>
          <p class="login-link">
            Já tem conta? <a routerLink="/login">Faça login</a>
          </p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .register-container {
      display: flex; justify-content: center; align-items: center;
      min-height: 100vh; background: #f0f4f8;
    }
    .register-card { max-width: 400px; width: 100%; padding: 24px; border-radius: 16px; }
    mat-card-header { justify-content: center; margin-bottom: 24px; }
    mat-card-title { font-size: 28px !important; color: #1B2A4A; }
    .full-width { width: 100%; }
    .strength-label { font-size: 12px; margin: 4px 0 16px; color: #666; }
    .login-link { text-align: center; margin-top: 16px; }
    .login-link a { color: #1B2A4A; font-weight: 500; }
    .register-container.dark { background: #0f0f1a; }
    .dark .register-card { background: #1e1e32 !important; }
    .dark mat-card-title { color: #ffffff !important; }
    .dark mat-card-subtitle { color: #a0a0b8 !important; }
    .dark .strength-label { color: #a0a0b8; }
    .dark .login-link { color: #a0a0b8; }
    .dark .login-link a { color: #60a5fa; }
    .dark .mat-icon { color: #a0a0b8 !important; }
    .dark .mat-mdc-form-field .mat-mdc-input-element, .dark .mat-mdc-form-field input { color: #e0e0e0 !important; }
    .dark .mat-mdc-form-field .mdc-floating-label { color: rgba(255,255,255,0.6) !important; }
    .dark .mat-mdc-form-field .mdc-notched-outline__leading, .dark .mat-mdc-form-field .mdc-notched-outline__notch, .dark .mat-mdc-form-field .mdc-notched-outline__trailing { border-color: rgba(255,255,255,0.25) !important; }
  `]
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  hidePassword = true;
  loading = false;
  passwordStrength = 0;
  strengthColor: 'warn' | 'accent' | 'primary' = 'warn';
  strengthLabel = '';

  constructor(private authService: AuthService, private router: Router, private snackBar: MatSnackBar, public themeService: ThemeService) {}

  updateStrength(): void {
    let score = 0;
    if (this.password.length >= 6) score += 25;
    if (this.password.length >= 10) score += 25;
    if (/[A-Z]/.test(this.password) && /[a-z]/.test(this.password)) score += 25;
    if (/[0-9!@#$%^&*]/.test(this.password)) score += 25;
    this.passwordStrength = score;
    if (score <= 25) { this.strengthColor = 'warn'; this.strengthLabel = 'Fraca'; }
    else if (score <= 50) { this.strengthColor = 'warn'; this.strengthLabel = 'Razoável'; }
    else if (score <= 75) { this.strengthColor = 'accent'; this.strengthLabel = 'Boa'; }
    else { this.strengthColor = 'primary'; this.strengthLabel = 'Forte'; }
  }

  onSubmit(): void {
    this.loading = true;
    this.authService.register({ name: this.name, email: this.email, password: this.password }).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.loading = false;
        this.snackBar.open(err.error?.error || 'Erro ao registrar', 'Fechar', { duration: 3000 });
      }
    });
  }
}
