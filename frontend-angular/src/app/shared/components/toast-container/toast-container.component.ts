import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div class="toast-wrapper">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class]="'toast-' + toast.type">
          <span>{{ toast.message }}</span>
          <button class="toast-close" (click)="toastService.remove(toast.id)">×</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-wrapper {
      position: fixed; bottom: 24px; right: 24px;
      display: flex; flex-direction: column; gap: 8px; z-index: 9999;
    }
    .toast {
      display: flex; align-items: center; gap: 10px;
      padding: 11px 14px; border-radius: 10px;
      background: var(--bg-surface); border: 1px solid var(--border);
      backdrop-filter: blur(12px);
      color: var(--text-primary); font-size: 13px; font-family: var(--font-mono);
      min-width: 260px; max-width: 380px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.5);
      animation: slide-right 0.3s cubic-bezier(0.16,1,0.3,1) forwards;
    }
    .toast::before {
      content: ''; width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0;
    }
    .toast-error { border-color: rgba(255,80,114,0.3); }
    .toast-error::before { background: var(--danger); box-shadow: 0 0 8px var(--danger); }
    .toast-success { border-color: rgba(57,217,138,0.3); }
    .toast-success::before { background: var(--success); box-shadow: 0 0 8px var(--success); }
    .toast-warning { border-color: rgba(255,181,71,0.3); }
    .toast-warning::before { background: var(--warning); box-shadow: 0 0 8px var(--warning); }
    .toast-close {
      margin-left: auto; background: none; border: none; cursor: pointer;
      color: var(--text-tertiary); font-size: 16px; line-height: 1; padding: 2px 4px;
      border-radius: 4px; transition: color 0.15s;
    }
    .toast-close:hover { color: var(--text-primary); }
  `],
})
export class ToastContainerComponent {
  toastService = inject(ToastService);
}
