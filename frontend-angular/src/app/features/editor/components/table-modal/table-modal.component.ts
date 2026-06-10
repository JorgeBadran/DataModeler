import { Component, Output, EventEmitter, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-table-modal',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="modal-overlay" (click)="close.emit()">
      <div class="modal-box animate-modal" (click)="$event.stopPropagation()">
        <div style="margin-bottom:20px">
          <h2 style="font-family:var(--font-display);font-size:18px;font-weight:700;color:var(--text-primary)">Nueva tabla</h2>
          <p style="font-size:12px;color:var(--text-muted);margin-top:4px;font-family:var(--font-mono)">Ingresa el nombre de la tabla SQL</p>
        </div>
        <div style="display:flex;flex-direction:column;gap:16px">
          <input class="modal-input" type="text" placeholder="nombre_tabla" [(ngModel)]="name" (keydown.enter)="handleSubmit()" autofocus>
          <div style="display:flex;gap:8px">
            <button class="btn-primary" style="flex:1" [disabled]="saving()" (click)="handleSubmit()">
              {{ saving() ? 'Creando...' : 'Crear tabla' }}
            </button>
            <button class="btn-ghost" (click)="close.emit()">Cancelar</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed; inset: 0; z-index: 50;
      display: flex; align-items: center; justify-content: center;
      background: rgba(0,0,0,0.75); backdrop-filter: blur(4px);
    }
    .modal-box {
      background: var(--bg-surface); border: 1px solid var(--border);
      border-top: 2px solid var(--primary); border-radius: 12px; padding: 28px;
      width: 100%; max-width: 380px;
      box-shadow: 0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(59,107,255,0.08);
    }
    .modal-input {
      width: 100%; padding: 11px 14px; background: var(--bg-elevated);
      border: 1px solid var(--border); border-radius: 8px; color: var(--text-primary);
      font-family: var(--font-mono); font-size: 14px; outline: none;
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    .modal-input:focus { border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-glow); }
    .btn-primary {
      padding: 10px 0; background: var(--primary); border: none; border-radius: 8px;
      color: white; font-family: var(--font-body); font-weight: 500; font-size: 14px;
      cursor: pointer; transition: background 0.15s; box-shadow: 0 0 20px var(--primary-glow);
    }
    .btn-primary:hover:not(:disabled) { background: var(--primary-hover); }
    .btn-primary:disabled { background: var(--bg-elevated); color: var(--text-muted); cursor: not-allowed; box-shadow: none; }
    .btn-ghost {
      padding: 10px 16px; background: transparent; border: 1px solid var(--border);
      border-radius: 8px; color: var(--text-secondary); font-family: var(--font-body); font-size: 14px; cursor: pointer;
    }
    .btn-ghost:hover { border-color: var(--border-active); color: var(--text-primary); }
  `],
})
export class TableModalComponent {
  @Output() confirm = new EventEmitter<string>();
  @Output() close = new EventEmitter<void>();

  name = '';
  saving = signal(false);

  handleSubmit(): void {
    if (!this.name.trim()) return;
    this.saving.set(true);
    this.confirm.emit(this.name.trim());
  }
}
