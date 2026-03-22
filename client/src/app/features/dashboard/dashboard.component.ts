import { Component, OnInit, AfterViewInit, OnDestroy, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { LoadingSkeletonComponent } from '../../shared/components/loading-skeleton/loading-skeleton.component';
import { TaskService } from '../../core/services/task.service';
import { AuthService } from '../../core/services/auth.service';
import { TaskItem } from '../../core/models/task.model';
import { ThemeService } from '../../core/services/theme.service';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, PageHeaderComponent, LoadingSkeletonComponent],
  template: `
    <app-page-header title="Dashboard" [subtitle]="'Bem-vindo, ' + (authService.currentUser?.name || '')"></app-page-header>

    <app-loading-skeleton *ngIf="loading" [rows]="3" type="card"></app-loading-skeleton>

    <div class="dashboard-container" *ngIf="!loading">
      <div class="stats-grid">
        <mat-card class="stat-card total">
          <mat-icon>assignment</mat-icon>
          <div class="stat-info">
            <span class="stat-value">{{ totalCount }}</span>
            <span class="stat-label">Total</span>
          </div>
        </mat-card>
        <mat-card class="stat-card todo">
          <mat-icon>pending_actions</mat-icon>
          <div class="stat-info">
            <span class="stat-value">{{ todoCount }}</span>
            <span class="stat-label">A Fazer</span>
          </div>
        </mat-card>
        <mat-card class="stat-card progress">
          <mat-icon>autorenew</mat-icon>
          <div class="stat-info">
            <span class="stat-value">{{ inProgressCount }}</span>
            <span class="stat-label">Em Progresso</span>
          </div>
        </mat-card>
        <mat-card class="stat-card done">
          <mat-icon>check_circle</mat-icon>
          <div class="stat-info">
            <span class="stat-value">{{ doneCount }}</span>
            <span class="stat-label">Concluídas</span>
          </div>
        </mat-card>
        <mat-card class="stat-card overdue">
          <mat-icon>warning</mat-icon>
          <div class="stat-info">
            <span class="stat-value">{{ overdueCount }}</span>
            <span class="stat-label">Atrasadas</span>
          </div>
        </mat-card>
      </div>

      <div class="charts-row">
        <mat-card class="chart-card">
          <mat-card-header><mat-card-title>Tarefas por Status</mat-card-title></mat-card-header>
          <mat-card-content>
            <div class="chart-wrapper">
              <canvas #statusChart></canvas>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="chart-card">
          <mat-card-header><mat-card-title>Tarefas por Prioridade</mat-card-title></mat-card-header>
          <mat-card-content>
            <div class="chart-wrapper">
              <canvas #priorityChart></canvas>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <div class="cards-row">
        <mat-card class="due-card">
          <mat-card-header><mat-card-title>Vencendo em Breve</mat-card-title></mat-card-header>
          <mat-card-content>
            <div class="due-item" *ngFor="let t of upcomingTasks">
              <span class="due-title">{{ t.title }}</span>
              <span class="due-date" [class.overdue]="isOverdue(t)">
                {{ t.dueDate | date:'dd/MM/yyyy' }}
              </span>
            </div>
            <p *ngIf="upcomingTasks.length === 0" class="no-items">Nenhuma tarefa com prazo definido</p>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; overflow: hidden; }
    .dashboard-container {
      display: flex;
      flex-direction: column;
      gap: 24px;
      padding-bottom: 32px;
      max-width: 100%;
      overflow: hidden;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 20px;
    }
    .stat-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      border-radius: 12px;
      gap: 8px;
      text-align: center;
    }
    .stat-card mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
    }
    .stat-card.total mat-icon { color: #6366f1; }
    .stat-card.todo mat-icon { color: #f59e0b; }
    .stat-card.progress mat-icon { color: #3b82f6; }
    .stat-card.done mat-icon { color: #10b981; }
    .stat-card.overdue mat-icon { color: #ef4444; }
    .stat-info {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .stat-value {
      font-size: 28px;
      font-weight: 700;
      color: #1e1e1e;
    }
    .stat-label {
      font-size: 14px;
      color: #666;
    }
    .charts-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      min-width: 0;
    }
    @media (max-width: 768px) {
      .charts-row { grid-template-columns: 1fr; }
    }
    .chart-card {
      border-radius: 12px;
      min-width: 0;
      overflow: hidden;
    }
    .chart-wrapper {
      position: relative;
      width: 100%;
      height: 300px;
      padding: 16px;
      box-sizing: border-box;
    }
    .chart-wrapper canvas {
      width: 100% !important;
      height: 100% !important;
    }
    .cards-row {
      display: grid;
      grid-template-columns: 1fr;
      gap: 20px;
    }
    .due-card {
      border-radius: 12px;
    }
    .due-item {
      display: flex;
      align-items: center;
      padding: 8px 0;
      border-bottom: 1px solid #f0f0f0;
      gap: 8px;
    }
    .due-title { flex: 1; }
    .due-date { font-size: 13px; color: #666; }
    .due-date.overdue { color: #ef4444; font-weight: 500; }
    .no-items { color: #999; text-align: center; padding: 16px; }
  `]
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('statusChart') statusChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('priorityChart') priorityChartRef!: ElementRef<HTMLCanvasElement>;

  loading = true;
  tasks: TaskItem[] = [];
  totalCount = 0;
  todoCount = 0;
  inProgressCount = 0;
  doneCount = 0;
  overdueCount = 0;
  upcomingTasks: TaskItem[] = [];

  private statusChart: Chart | null = null;
  private priorityChart: Chart | null = null;
  private dataReady = false;
  private viewReady = false;

  private isDark = false;

  constructor(
    private taskService: TaskService,
    public authService: AuthService,
    private cdr: ChangeDetectorRef,
    private themeService: ThemeService
  ) {
    this.themeService.isDark$.subscribe(v => {
      const changed = this.isDark !== v;
      this.isDark = v;
      if (changed && this.dataReady && this.viewReady) {
        this.statusChart?.destroy();
        this.priorityChart?.destroy();
        this.statusChart = null;
        this.priorityChart = null;
        setTimeout(() => this.createCharts(), 50);
      }
    });
  }

  ngOnInit(): void {
    this.taskService.getAll({ page: 1, pageSize: 100 }).subscribe({
      next: (res) => {
        this.tasks = res.items;
        this.computeStats();
        this.loading = false;
        this.dataReady = true;
        this.tryCreateCharts();
      },
      error: () => this.loading = false
    });
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.tryCreateCharts();
  }

  private tryCreateCharts(): void {
    if (this.dataReady && this.viewReady) {
      this.cdr.detectChanges();
      setTimeout(() => {
        if (this.statusChartRef && this.priorityChartRef) {
          this.createCharts();
        } else {
          setTimeout(() => this.createCharts(), 500);
        }
      }, 50);
    }
  }

  ngOnDestroy(): void {
    this.statusChart?.destroy();
    this.priorityChart?.destroy();
  }

  private computeStats(): void {
    this.totalCount = this.tasks.length;
    this.todoCount = this.tasks.filter(t => t.status === 'Todo').length;
    this.inProgressCount = this.tasks.filter(t => t.status === 'InProgress').length;
    this.doneCount = this.tasks.filter(t => t.status === 'Done').length;
    this.overdueCount = this.tasks.filter(t => this.isOverdue(t) && t.status !== 'Done').length;

    this.upcomingTasks = this.tasks
      .filter(t => t.dueDate && t.status !== 'Done')
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
      .slice(0, 5);
  }

  private createCharts(): void {
    this.createStatusChart();
    this.createPriorityChart();
  }

  private createStatusChart(): void {
    if (!this.statusChartRef) return;
    const ctx = this.statusChartRef.nativeElement.getContext('2d');
    if (!ctx) return;

    const textColor = this.isDark ? '#e0e0e0' : '#333333';
    const borderColor = this.isDark ? '#2d2d44' : '#ffffff';

    this.statusChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['A Fazer', 'Em Progresso', 'Concluídas'],
        datasets: [{
          data: [this.todoCount, this.inProgressCount, this.doneCount],
          backgroundColor: ['#f59e0b', '#3b82f6', '#10b981'],
          borderWidth: 2,
          borderColor
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 16,
              usePointStyle: true,
              pointStyleWidth: 12,
              font: { size: 13 },
              color: textColor
            }
          }
        },
        cutout: '60%'
      }
    });
  }

  private createPriorityChart(): void {
    if (!this.priorityChartRef) return;
    const ctx = this.priorityChartRef.nativeElement.getContext('2d');
    if (!ctx) return;

    const urgentCount = this.tasks.filter(t => t.priority === 'Urgent').length;
    const highCount = this.tasks.filter(t => t.priority === 'High').length;
    const mediumCount = this.tasks.filter(t => t.priority === 'Medium').length;
    const lowCount = this.tasks.filter(t => t.priority === 'Low').length;

    const txtColor = this.isDark ? '#e0e0e0' : '#333333';
    const gridColor = this.isDark ? 'rgba(255,255,255,0.1)' : '#f0f0f0';

    this.priorityChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Urgente', 'Alta', 'Média', 'Baixa'],
        datasets: [{
          label: 'Tarefas',
          data: [urgentCount, highCount, mediumCount, lowCount],
          backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6', '#10b981'],
          borderRadius: 6,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1,
              font: { size: 12 },
              color: txtColor
            },
            grid: { color: gridColor }
          },
          x: {
            ticks: { font: { size: 13 }, color: txtColor },
            grid: { display: false }
          }
        }
      }
    });
  }

  isOverdue(task: TaskItem): boolean {
    return !!task.dueDate && new Date(task.dueDate) < new Date();
  }
}
