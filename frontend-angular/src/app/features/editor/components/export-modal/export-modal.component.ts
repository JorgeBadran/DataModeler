import { Component, Input, Output, EventEmitter, signal } from '@angular/core';

@Component({
  selector: 'app-export-modal',
  standalone: true,
  template: `
    <div class="modal-overlay" (click)="close.emit()">
      <div class="modal-box animate-modal" (click)="$event.stopPropagation()">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
          <div>
            <h2 style="font-family:var(--font-display);font-size:18px;font-weight:700;color:var(--text-primary)">Exportar SQL</h2>
            <p style="font-size:11px;color:var(--text-muted);margin-top:3px;font-family:var(--font-mono)">
              Schema generado · {{ lineCount }} líneas
            </p>
          </div>
          <button class="close-btn" (click)="close.emit()">×</button>
        </div>

        <div class="code-block">
          <div class="code-toolbar">
            <div style="display:flex;gap:6px">
              <div style="width:10px;height:10px;border-radius:50%;background:#ff5f57;opacity:0.6"></div>
              <div style="width:10px;height:10px;border-radius:50%;background:#febc2e;opacity:0.6"></div>
              <div style="width:10px;height:10px;border-radius:50%;background:#28c840;opacity:0.6"></div>
            </div>
            <span style="font-size:10px;color:var(--text-muted);font-family:var(--font-mono)">schema.sql</span>
          </div>
          <pre class="code-pre">{{ sql || '-- Sin tablas para exportar' }}</pre>
        </div>

        <div style="display:flex;justify-content:flex-end;gap:8px">
          <button class="btn-copy" [class.copied]="copied()" (click)="handleCopy()">
            @if (copied()) {
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path d="M2 7l3 3 6-6" stroke="#4ade80" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Copiado
            } @else {
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <rect x="4.5" y="4.5" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="1.2"/>
                <path d="M4.5 8.5H3a1.5 1.5 0 01-1.5-1.5V3A1.5 1.5 0 013 1.5h4A1.5 1.5 0 018.5 3v1.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
              </svg>
              Copiar SQL
            }
          </button>
          <button class="btn-primary" (click)="close.emit()">Cerrar</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center;
      background: rgba(0,0,0,0.8); backdrop-filter: blur(6px);
    }
    .modal-box {
      background: var(--bg-surface); border: 1px solid var(--border); border-top: 2px solid var(--accent);
      border-radius: 12px; padding: 28px; width: 100%; max-width: 680px;
      box-shadow: 0 32px 80px rgba(0,0,0,0.6);
    }
    .close-btn {
      background: none; border: none; cursor: pointer; color: var(--text-muted);
      font-size: 20px; line-height: 1; padding: 4px 8px; border-radius: 6px; transition: color 0.15s;
    }
    .close-btn:hover { color: var(--text-primary); }
    .code-block {
      background: var(--bg-base); border: 1px solid var(--border); border-radius: 8px;
      overflow: hidden; margin-bottom: 16px;
    }
    .code-toolbar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 8px 14px; border-bottom: 1px solid var(--border); background: var(--bg-elevated);
    }
    .code-pre {
      padding: 16px; color: #4ade80; font-size: 12px; font-family: var(--font-mono);
      line-height: 1.7; overflow-y: auto; max-height: 340px; white-space: pre-wrap;
      word-break: break-word; margin: 0;
    }
    .btn-copy {
      display: inline-flex; align-items: center; gap: 6px; padding: 9px 18px;
      background: var(--bg-elevated); border: 1px solid var(--border); border-radius: 8px;
      color: var(--text-secondary); font-size: 13px; font-family: var(--font-body);
      cursor: pointer; transition: all 0.2s;
    }
    .btn-copy.copied { background: rgba(74,222,128,0.12); border-color: rgba(74,222,128,0.4); color: #4ade80; }
    .btn-primary {
      padding: 9px 18px; background: var(--primary); border: none; border-radius: 8px;
      color: white; font-size: 13px; font-family: var(--font-body); font-weight: 500;
      cursor: pointer; transition: background 0.15s; box-shadow: 0 0 16px var(--primary-glow);
    }
    .btn-primary:hover { background: var(--primary-hover); }
  `],
})
export class ExportModalComponent {
  @Input({ required: true }) sql!: string;
  @Output() close = new EventEmitter<void>();

  copied = signal(false);

  get lineCount(): number {
    return this.sql?.split('\n').length ?? 0;
  }

  handleCopy(): void {
    navigator.clipboard.writeText(this.sql);
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }
}
