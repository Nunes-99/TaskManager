import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="skeleton-container" [ngClass]="type">
      <div class="skeleton-item" *ngFor="let item of items">
        <div class="skeleton-line" [style.width]="getWidth(i)" *ngFor="let i of [0,1,2]"></div>
      </div>
    </div>
  `,
  styles: [`
    .skeleton-container { display: flex; flex-direction: column; gap: 16px; }
    .skeleton-container.card { flex-direction: row; flex-wrap: wrap; gap: 16px; }
    .skeleton-item {
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }
    .skeleton-container.card .skeleton-item { flex: 1; min-width: 250px; }
    .skeleton-line {
      height: 14px;
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
      border-radius: 4px;
      margin-bottom: 10px;
    }
    @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
  `]
})
export class LoadingSkeletonComponent {
  @Input() rows = 3;
  @Input() type: 'card' | 'table' | 'chart' = 'table';

  get items(): number[] {
    return Array(this.rows).fill(0);
  }

  getWidth(index: number): string {
    return ['100%', '75%', '50%'][index] || '100%';
  }
}
