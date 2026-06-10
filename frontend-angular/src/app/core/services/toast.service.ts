import { Injectable, signal } from '@angular/core';
import { Toast } from '../../shared/models';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private _toasts = signal<Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();

  add(message: string, type: Toast['type'] = 'error'): void {
    const id = Date.now();
    this._toasts.update(t => [...t, { id, message, type }]);
    setTimeout(() => this.remove(id), 4000);
  }

  remove(id: number): void {
    this._toasts.update(t => t.filter(toast => toast.id !== id));
  }
}
