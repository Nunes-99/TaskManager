import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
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
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatCardModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatIconModule, MatSnackBarModule],
  template: `
    <div class="container" [class.dark]="themeService.isDark$ | async">
      <mat-card class="card">
        <mat-card-header>
          <mat-card-title>Recuperar Senha</mat-card-title>
          <mat-card-subtitle>Informe seu email para receber o link de recuperação</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <div *ngIf="!sent">
            <form (ngSubmit)="onSubmit()">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Email</mat-label>
                <input matInput type="email" [(ngModel)]="email" name="email" required>
                <mat-icon matPrefix>email</mat-icon>
              </mat-form-field>
              <button mat-raised-button color="primary" class="full-width" type="submit" [disabled]="loading || !email">
                {{ loading ? 'Enviando...' : 'Enviar Link de Recuperação' }}
              </button>
            </form>
          </div>
          <div *ngIf="sent" class="success-msg">
            <mat-icon class="success-icon">check_circle</mat-icon>
            <p>Se o email informado estiver cadastrado, você receberá um link de recuperação.</p>
            <p class="dev-note"><strong>Dev:</strong> Verifique o console do backend para o link de reset.</p>
          </div>
          <p class="back-link">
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
    .dev-note {
      margin-top: 12px; padding: 8px 12px; background: #fef3c7;
      border-radius: 8px; font-size: 13px; color: #92400e;
    }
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
    .dark .dev-note { background: rgba(245,158,11,0.15) !important; color: #fcd34d !important; }
    .dark .back-link a { color: #60a5fa !important; }
    .dark .mat-icon { color: #a0a0b8 !important; }
    .dark .success-icon { color: #34d399 !important; }
    .dark .mat-mdc-form-field .mat-mdc-input-element, .dark .mat-mdc-form-field input { color: #e0e0e0 !important; }
    .dark .mat-mdc-form-field .mdc-floating-label { color: rgba(255,255,255,0.6) !important; }
    .dark .mat-mdc-form-field .mdc-notched-outline__leading, .dark .mat-mdc-form-field .mdc-notched-outline__notch, .dark .mat-mdc-form-field .mdc-notched-outline__trailing { border-color: rgba(255,255,255,0.25) !important; }
  `]
})
export class ForgotPasswordComponent {
  email = '';
  loading = false;
  sent = false;

  constructor(private http: HttpClient, private snackBar: MatSnackBar, public themeService: ThemeService) {}

  onSubmit(): void {
    this.loading = true;
    this.http.post(`${environment.apiUrl}/auth/forgot-password`, { email: this.email }).subscribe({
      next: () => {
        this.sent = true;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.snackBar.open('Erro ao processar solicitação', 'Fechar', { duration: 3000 });
      }
    });
  }
}
