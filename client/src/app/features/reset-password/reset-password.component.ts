import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { environment } from '../../environments/environment';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatCardModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatIconModule, MatSnackBarModule],
  template: `
    <div class="container" [class.dark]="themeService.isDark$ | async">
      <mat-card class="card">
        <mat-card-header>
          <mat-card-title>Redefinir Senha</mat-card-title>
          <mat-card-subtitle>{{ success ? 'Senha redefinida!' : 'Informe sua nova senha' }}</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <div *ngIf="!token" class="error-msg">
            <mat-icon class="error-icon">error</mat-icon>
            <p>Token de recuperação não encontrado. Solicite um novo link.</p>
          </div>

          <div *ngIf="token && !success">
            <form (ngSubmit)="onSubmit()">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Nova Senha</mat-label>
                <input matInput [type]="hidePassword ? 'password' : 'text'"
                  [(ngModel)]="newPassword" name="newPassword" required minlength="6">
                <mat-icon matPrefix>lock</mat-icon>
                <button mat-icon-button matSuffix type="button" (click)="hidePassword = !hidePassword">
                  <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
              </mat-form-field>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Confirmar Senha</mat-label>
                <input matInput [type]="hideConfirm ? 'password' : 'text'"
                  [(ngModel)]="confirmPassword" name="confirmPassword" required>
                <mat-icon matPrefix>lock_outline</mat-icon>
                <button mat-icon-button matSuffix type="button" (click)="hideConfirm = !hideConfirm">
                  <mat-icon>{{ hideConfirm ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
              </mat-form-field>
              <p class="error-text" *ngIf="confirmPassword && newPassword !== confirmPassword">
                As senhas não coincidem.
              </p>
              <button mat-raised-button color="primary" class="full-width" type="submit"
                [disabled]="loading || !newPassword || newPassword.length < 6 || newPassword !== confirmPassword">
                {{ loading ? 'Redefinindo...' : 'Redefinir Senha' }}
              </button>
            </form>
          </div>

          <div *ngIf="success" class="success-msg">
            <mat-icon class="success-icon">check_circle</mat-icon>
            <p>Sua senha foi redefinida com sucesso!</p>
            <button mat-raised-button color="primary" routerLink="/login" class="full-width">
              Ir para o Login
            </button>
          </div>

          <p class="back-link" *ngIf="!success">
            <a routerLink="/login"><mat-icon>arrow_back</mat-icon> Voltar para o login</a>
          </p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .container {
      display: flex; justify-content: center; align-items: center;
      min-height: 100vh; background: #f0f4f8;
    }
    .card { max-width: 420px; width: 100%; padding: 24px; border-radius: 16px; }
    mat-card-header { justify-content: center; margin-bottom: 24px; }
    mat-card-title { font-size: 24px !important; color: #1B2A4A; }
    .full-width { width: 100%; }
    .success-msg { text-align: center; padding: 16px 0; }
    .success-icon { font-size: 64px; width: 64px; height: 64px; color: #10b981; }
    .error-msg { text-align: center; padding: 16px 0; }
    .error-icon { font-size: 64px; width: 64px; height: 64px; color: #ef4444; }
    .error-text { color: #ef4444; font-size: 13px; margin: -8px 0 8px; }
    .back-link { text-align: center; margin-top: 16px; }
    .back-link a {
      color: #1B2A4A; font-weight: 500; text-decoration: none;
      display: inline-flex; align-items: center; gap: 4px;
    }
    .back-link a mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .container.dark { background: #0f0f1a; }
    .dark .card { background: #1e1e32 !important; }
    .dark mat-card-title { color: #ffffff !important; }
    .dark mat-card-subtitle { color: #a0a0b8 !important; }
    .dark .success-msg p { color: #a0a0b8; }
    .dark .error-msg p { color: #a0a0b8; }
    .dark .error-text { color: #f87171; }
    .dark .back-link a { color: #60a5fa !important; }
    .dark .mat-icon { color: #a0a0b8 !important; }
    .dark .success-icon { color: #34d399 !important; }
    .dark .error-icon { color: #f87171 !important; }
    .dark .mat-mdc-form-field .mat-mdc-input-element, .dark .mat-mdc-form-field input { color: #e0e0e0 !important; }
    .dark .mat-mdc-form-field .mdc-floating-label { color: rgba(255,255,255,0.6) !important; }
    .dark .mat-mdc-form-field .mdc-notched-outline__leading, .dark .mat-mdc-form-field .mdc-notched-outline__notch, .dark .mat-mdc-form-field .mdc-notched-outline__trailing { border-color: rgba(255,255,255,0.25) !important; }
  `]
})
export class ResetPasswordComponent implements OnInit {
  token: string | null = null;
  newPassword = '';
  confirmPassword = '';
  hidePassword = true;
  hideConfirm = true;
  loading = false;
  success = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private snackBar: MatSnackBar,
    public themeService: ThemeService
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token');
  }

  onSubmit(): void {
    if (!this.token || this.newPassword !== this.confirmPassword) return;
    this.loading = true;
    this.http.post(`${environment.apiUrl}/auth/reset-password`, {
      token: this.token,
      newPassword: this.newPassword
    }).subscribe({
      next: () => {
        this.success = true;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.snackBar.open(err.error?.error || 'Token inválido ou expirado', 'Fechar', { duration: 3000 });
      }
    });
  }
}
