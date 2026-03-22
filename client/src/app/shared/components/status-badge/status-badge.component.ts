import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `<span class="badge" [ngClass]="color">{{ label }}</span>`,
  styles: [`
    .badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
      text-transform: uppercase;
    }
    .green { background: #dcfce7; color: #166534; }
    .red { background: #fee2e2; color: #991b1b; }
    .blue { background: #dbeafe; color: #1e40af; }
    .orange { background: #ffedd5; color: #9a3412; }
    .gray { background: #f3f4f6; color: #374151; }
    .purple { background: #e8f0fe; color: #6b21a8; }
  `]
})
export class StatusBadgeComponent {
  @Input() label = '';
  @Input() color: 'green' | 'red' | 'blue' | 'orange' | 'gray' | 'purple' = 'gray';
}
