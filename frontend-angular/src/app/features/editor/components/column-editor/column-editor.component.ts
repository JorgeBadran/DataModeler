import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorService } from '../../services/editor.service';
import { ColumnsApiService } from '../../../../shared/api/columns-api.service';
import { TablesApiService } from '../../../../shared/api/tables-api.service';
import { Column } from '../../../../shared/models';

const SQL_TYPES = ['INTEGER', 'BIGINT', 'SMALLINT', 'NUMERIC', 'FLOAT', 'DOUBLE', 'DECIMAL', 'REAL', 'VARCHAR', 'CHAR', 'TEXT', 'BLOB', 'BOOLEAN', 'DATE', 'DATETIME', 'TIMESTAMP', 'UUID', 'JSON'];

const TYPE_COLORS: Record<string, string> = {
  INTEGER: '#60a5fa', BIGINT: '#60a5fa', SMALLINT: '#60a5fa', NUMERIC: '#60a5fa',
  FLOAT: '#60a5fa', DOUBLE: '#60a5fa', DECIMAL: '#60a5fa', REAL: '#60a5fa',
  VARCHAR: '#34d399', CHAR: '#34d399', TEXT: '#34d399', BLOB: '#34d399',
  BOOLEAN: '#f59e0b', DATE: '#a78bfa', DATETIME: '#a78bfa', TIMESTAMP: '#a78bfa',
  UUID: '#fb923c', JSON: '#f472b6',
};

interface ColForm {
  name: string; dataType: string; nullable: boolean;
  isPrimaryKey: boolean; isUnique: boolean; isIndex: boolean; length: string;
}

const DEFAULT_FORM: ColForm = { name: '', dataType: 'VARCHAR', nullable: true, isPrimaryKey: false, isUnique: false, isIndex: false, length: '' };

@Component({
  selector: 'app-column-editor',
  standalone: true,
  imports: [FormsModule],
  template: `
    @if (!editorService.selectedTable()) {
      <div class="sidebar-empty animate-slide-right">
        <div class="empty-icon">
          <svg width="22" height="22" viewBox="0 0 36 36" fill="none" style="opacity:0.3">
            <rect x="2" y="2" width="14" height="14" rx="2" stroke="white" stroke-width="1.5"/>
            <rect x="20" y="2" width="14" height="14" rx="2" stroke="white" stroke-width="1.5"/>
            <rect x="2" y="20" width="14" height="14" rx="2" stroke="white" stroke-width="1.5"/>
            <rect x="20" y="20" width="14" height="14" rx="2" stroke="white" stroke-width="1.5"/>
          </svg>
        </div>
        <div>
          <p class="empty-title">Sin selección</p>
          <p class="empty-sub">Selecciona una tabla<br>para editar columnas</p>
        </div>
      </div>
    } @else {
      <div class="sidebar animate-slide-right">
        <!-- Header -->
        <div class="sidebar-header">
          <div class="header-top">
            <h2 class="sidebar-title">{{ editorService.selectedTable()!.name }}</h2>
            <button class="delete-table-btn" (click)="removeTable()" [disabled]="deletingTable()" title="Eliminar tabla">
              @if (deletingTable()) {
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style="animation:spin 0.6s linear infinite">
                  <circle cx="6" cy="6" r="4.5" stroke="currentColor" stroke-width="1.5" stroke-dasharray="14 6"/>
                </svg>
              } @else {
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2 3h8M5 3V2h2v1M4 3v6.5a.5.5 0 00.5.5h3a.5.5 0 00.5-.5V3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              }
            </button>
          </div>
          <p class="sidebar-sub">{{ editorService.selectedTable()!.columns?.length || 0 }} columna{{ editorService.selectedTable()!.columns?.length !== 1 ? 's' : '' }}</p>
        </div>

        <!-- Columns list -->
        <div class="col-list">
          @if ((editorService.selectedTable()!.columns?.length ?? 0) === 0 && !adding()) {
            <p class="empty-list">Sin columnas</p>
          }
          @for (col of editorService.selectedTable()!.columns; track col.id) {
            <div class="col-row" (mouseenter)="hoveredColId.set(col.id)" (mouseleave)="hoveredColId.set(null)">
              <button class="pk-btn" [class.pk-active]="col.isPrimaryKey" (click)="togglePK(col)">PK</button>
              <div class="col-info">
                <p class="col-name">{{ col.name }}</p>
                @if (!col.nullable || col.isUnique || col.isIndex) {
                  <p class="col-flags">
                    @if (!col.nullable) { <span style="color:rgba(255,77,109,0.6)">NOT NULL</span> }
                    @if (!col.nullable && (col.isUnique || col.isIndex)) { <span> · </span> }
                    @if (col.isUnique) { <span style="color:rgba(59,107,255,0.6)">UNIQUE</span> }
                    @if (col.isUnique && col.isIndex) { <span> · </span> }
                    @if (col.isIndex) { <span style="color:rgba(0,212,170,0.6)">INDEX</span> }
                  </p>
                }
              </div>
              <span class="col-type" [style.color]="typeColor(col)">{{ col.dataType }}{{ col.length ? '(' + col.length + ')' : '' }}</span>
              <button class="delete-btn" [class.visible]="hoveredColId() === col.id" (click)="removeCol(col)">
                <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                  <path d="M1 1l9 9M10 1L1 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
              </button>
            </div>
          }
        </div>

        <!-- Footer: add form or add button -->
        <div class="sidebar-footer">
          @if (adding()) {
            <div style="display:flex;flex-direction:column;gap:8px">
              <input class="mini-input" type="text" placeholder="nombre_columna" [(ngModel)]="form.name" autofocus>
              <div style="display:flex;gap:6px">
                <select class="mini-input" style="flex:1" [(ngModel)]="form.dataType" [style.color]="typeColors[form.dataType] || 'var(--text-secondary)'">
                  @for (t of sqlTypes; track t) {
                    <option [value]="t">{{ t }}</option>
                  }
                </select>
                <input class="mini-input" type="number" placeholder="len" style="width:56px" [(ngModel)]="form.length">
              </div>
              <div style="display:flex;gap:12px">
                <label class="check-label"><input type="checkbox" [(ngModel)]="form.isPrimaryKey" style="accent-color:var(--primary)"> PK</label>
                <label class="check-label"><input type="checkbox" [ngModel]="!form.nullable" (ngModelChange)="form.nullable = !$event" style="accent-color:var(--primary)"> NN</label>
                <label class="check-label"><input type="checkbox" [(ngModel)]="form.isUnique" style="accent-color:var(--primary)"> UQ</label>
                <label class="check-label"><input type="checkbox" [(ngModel)]="form.isIndex" style="accent-color:var(--primary)"> IDX</label>
              </div>
              <div style="display:flex;gap:6px">
                <button class="btn-save" [disabled]="saving()" (click)="handleAdd()">{{ saving() ? '...' : 'Agregar' }}</button>
                <button class="btn-cancel" (click)="cancelAdd()">✕</button>
              </div>
            </div>
          } @else {
            <button class="btn-add-col" (click)="adding.set(true)">+ Agregar columna</button>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    :host { display: flex; height: 100%; }
    .sidebar-empty, .sidebar {
      width: 288px; background: var(--bg-surface); border-right: 1px solid var(--border);
      display: flex; flex-direction: column;
    }
    .sidebar-empty { align-items: center; justify-content: center; gap: 14px; padding: 24px; text-align: center; }
    .empty-icon {
      width: 52px; height: 52px; background: var(--bg-elevated); border: 1px solid var(--border);
      border-radius: 14px; display: flex; align-items: center; justify-content: center;
    }
    .empty-title { font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 4px; font-family: var(--font-display); }
    .empty-sub { font-size: 11px; color: var(--text-muted); font-family: var(--font-mono); line-height: 1.6; }
    .sidebar-header { padding: 14px 16px 12px; border-bottom: 1px solid var(--border); border-left: 3px solid var(--primary); }
    .header-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .sidebar-title { font-family: var(--font-display); font-size: 14px; font-weight: 700; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 180px; }
    .sidebar-sub { font-size: 10px; color: var(--text-muted); margin-top: 4px; font-family: var(--font-mono); }
    .delete-table-btn {
      display: inline-flex; align-items: center; justify-content: center;
      width: 26px; height: 26px; border-radius: 6px; flex-shrink: 0;
      background: rgba(255,77,109,0.08); border: 1px solid rgba(255,77,109,0.2);
      color: rgba(255,77,109,0.6); cursor: pointer; transition: all 0.15s;
    }
    .delete-table-btn:hover:not(:disabled) { background: rgba(255,77,109,0.15); border-color: rgba(255,77,109,0.45); color: #ff4d6d; }
    .delete-table-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .col-list { flex: 1; overflow-y: auto; padding: 6px 0; }
    .empty-list { padding: 24px 16px; text-align: center; font-size: 11px; color: var(--text-muted); font-family: var(--font-mono); }
    .col-row {
      display: flex; align-items: center; gap: 8px; padding: 8px 12px;
      transition: background 0.12s; border-bottom: 1px solid rgba(26,34,64,0.5);
    }
    .col-row:hover { background: var(--bg-elevated); }
    .pk-btn {
      background: transparent; border: 1px solid transparent; border-radius: 4px;
      padding: 2px 5px; font-size: 9px; font-family: var(--font-mono); font-weight: 700;
      color: var(--text-muted); cursor: pointer; letter-spacing: 0.05em; transition: all 0.15s; flex-shrink: 0;
    }
    .pk-btn.pk-active { background: rgba(251,191,36,0.12); border-color: rgba(251,191,36,0.35); color: #fbbf24; }
    .col-info { flex: 1; min-width: 0; }
    .col-name { font-size: 12px; color: var(--text-primary); font-family: var(--font-mono); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .col-flags { font-size: 9px; color: var(--text-muted); margin-top: 1px; font-family: var(--font-mono); }
    .col-type { font-size: 10px; font-family: var(--font-mono); font-style: italic; flex-shrink: 0; }
    .delete-btn {
      opacity: 0; transition: opacity 0.15s; background: none; border: none; cursor: pointer;
      color: var(--text-muted); padding: 2px; border-radius: 4px; flex-shrink: 0;
    }
    .delete-btn.visible { opacity: 1; }
    .delete-btn:hover { color: var(--danger); }
    .sidebar-footer { padding: 10px 12px; border-top: 1px solid var(--border); }
    .mini-input {
      width: 100%; padding: 8px 10px; background: var(--bg-elevated);
      border: 1px solid var(--border); border-radius: 7px; color: var(--text-primary);
      font-family: var(--font-mono); font-size: 12px; outline: none;
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    .mini-input:focus { border-color: var(--primary); box-shadow: 0 0 0 2px var(--primary-glow); }
    .check-label { display: flex; align-items: center; gap: 5px; cursor: pointer; font-size: 11px; color: var(--text-secondary); font-family: var(--font-mono); }
    .btn-save {
      flex: 1; padding: 8px 0; background: var(--primary); border: none; border-radius: 7px;
      color: white; font-size: 12px; font-weight: 500; cursor: pointer; transition: background 0.15s; font-family: var(--font-body);
    }
    .btn-save:hover:not(:disabled) { background: var(--primary-hover); }
    .btn-save:disabled { background: var(--bg-elevated); color: var(--text-muted); cursor: not-allowed; }
    .btn-cancel {
      padding: 8px 12px; background: var(--bg-elevated); border: 1px solid var(--border);
      border-radius: 7px; color: var(--text-secondary); font-size: 12px; cursor: pointer; font-family: var(--font-body);
    }
    .btn-cancel:hover { color: var(--text-primary); }
    .btn-add-col {
      width: 100%; padding: 9px 0; background: rgba(77,124,255,0.1); border: 1px solid rgba(77,124,255,0.35);
      border-radius: 8px; color: var(--primary); font-size: 12px; font-family: var(--font-body);
      font-weight: 600; cursor: pointer; transition: all 0.15s;
    }
    .btn-add-col:hover { background: rgba(77,124,255,0.2); border-color: var(--primary); box-shadow: 0 0 12px rgba(77,124,255,0.2); }
  `],
})
export class ColumnEditorComponent {
  editorService = inject(EditorService);
  private columnsApi = inject(ColumnsApiService);
  private tablesApi = inject(TablesApiService);

  readonly sqlTypes = SQL_TYPES;
  readonly typeColors = TYPE_COLORS;

  adding = signal(false);
  saving = signal(false);
  deletingTable = signal(false);
  hoveredColId = signal<string | null>(null);
  form: ColForm = { ...DEFAULT_FORM };

  removeTable(): void {
    const table = this.editorService.selectedTable();
    if (!table) return;
    if (!confirm(`¿Eliminar tabla "${table.name}"? También se eliminarán sus columnas.`)) return;
    this.deletingTable.set(true);
    this.tablesApi.remove(table.id).subscribe({
      next: () => this.editorService.removeTable(table.id),
      error: () => this.deletingTable.set(false),
    });
  }

  typeColor(col: Column): string {
    return TYPE_COLORS[col.dataType?.toUpperCase()] || '#6878a8';
  }

  handleAdd(): void {
    if (!this.form.name.trim()) return;
    const table = this.editorService.selectedTable();
    if (!table) return;

    this.saving.set(true);
    this.columnsApi.create(table.id, {
      name: this.form.name,
      dataType: this.form.dataType,
      nullable: this.form.nullable,
      isPrimaryKey: this.form.isPrimaryKey,
      isUnique: this.form.isUnique,
      isIndex: this.form.isIndex,
      length: this.form.length ? parseInt(this.form.length, 10) : undefined,
    }).subscribe({
      next: col => {
        this.editorService.addColumn(table.id, col);
        this.cancelAdd();
      },
      complete: () => this.saving.set(false),
    });
  }

  cancelAdd(): void {
    this.adding.set(false);
    this.form = { ...DEFAULT_FORM };
  }

  togglePK(col: Column): void {
    const table = this.editorService.selectedTable();
    if (!table) return;
    this.columnsApi.update(col.id, { isPrimaryKey: !col.isPrimaryKey }).subscribe(() => {
      this.editorService.updateColumn(table.id, col.id, { isPrimaryKey: !col.isPrimaryKey });
    });
  }

  removeCol(col: Column): void {
    const table = this.editorService.selectedTable();
    if (!table) return;
    this.columnsApi.remove(col.id).subscribe(() => {
      this.editorService.removeColumn(table.id, col.id);
    });
  }
}
