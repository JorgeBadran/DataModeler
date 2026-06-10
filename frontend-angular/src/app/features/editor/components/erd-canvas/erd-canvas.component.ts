import {
  Component, inject, signal, computed, ViewChild, ElementRef,
  AfterViewInit, OnDestroy, effect, Injector,
} from '@angular/core';
import { Graph, Node, Edge, Cell } from '@antv/x6';
import html2canvas from 'html2canvas';

import { EditorService } from '../../services/editor.service';
import { TablesApiService } from '../../../../shared/api/tables-api.service';
import { RelationsApiService } from '../../../../shared/api/relations-api.service';
import { Table, Column, Relation, RelationType } from '../../../../shared/models';

const DEBOUNCE_MS = 600;
const TABLE_W = 240;
const HEADER_H = 40;
const ROW_H = 30;

const TYPE_COLORS: Record<string, string> = {
  INTEGER: '#60a5fa', BIGINT: '#60a5fa', SMALLINT: '#60a5fa', NUMERIC: '#60a5fa',
  FLOAT: '#60a5fa', DOUBLE: '#60a5fa', DECIMAL: '#60a5fa', REAL: '#60a5fa',
  VARCHAR: '#34d399', CHAR: '#34d399', TEXT: '#34d399', BLOB: '#34d399',
  BOOLEAN: '#f59e0b',
  DATE: '#a78bfa', DATETIME: '#a78bfa', TIMESTAMP: '#a78bfa',
  UUID: '#fb923c',
  JSON: '#f472b6',
};

function typeColor(dataType: string): string {
  return TYPE_COLORS[dataType?.toUpperCase()] ?? '#6878a8';
}

function tableHeight(table: Table): number {
  return HEADER_H + (table.columns?.length ?? 0) * ROW_H + 8;
}

function buildTableHtml(table: Table, selected: boolean, pendingColId: string | null): string {
  const accent = table.color || '#3b6bff';
  const h = tableHeight(table);
  const cols = table.columns ?? [];

  const rows = cols.map((col, i) => {
    const bg = i % 2 === 0 ? 'rgba(0,0,0,0.015)' : 'transparent';
    const isPending = col.id === pendingColId;
    const rowBg = isPending ? 'rgba(77,124,255,0.12)' : bg;
    const textColor = isPending ? '#4d7cff' : 'var(--text-primary)';

    const pk = col.isPrimaryKey
      ? `<span class="col-pk">PK</span>`
      : '';
    const nn = !col.nullable
      ? `<span class="col-nn">NN</span>`
      : '';

    return `
      <div class="col-row" data-col-id="${col.id}" style="background:${rowBg}">
        ${pk}
        <span class="col-name" style="color:${textColor}">${col.name}</span>
        ${nn}
        <span class="col-type" style="color:${typeColor(col.dataType)}">${col.dataType}${col.length ? `(${col.length})` : ''}</span>
        <span class="col-port" data-col-id="${col.id}"></span>
      </div>`;
  }).join('');

  const borderColor = selected ? accent : 'var(--border)';
  const borderWidth = selected ? '2px' : '1.5px';
  const nameColor = selected ? accent : 'var(--text-primary)';
  const selBar = selected ? `<div class="sel-bar" style="background:${accent}"></div>` : '';

  return `
    <div class="tnode" style="width:${TABLE_W}px;height:${h}px;border:${borderWidth} solid ${borderColor}">
      ${selBar}
      <div class="tnode-shadow"></div>
      ${selected ? `<div class="tnode-glow" style="box-shadow:0 0 0 5px ${accent}30"></div>` : ''}
      <div class="tnode-header">
        <span class="tnode-name" style="color:${nameColor}">${table.name}</span>
        <span class="tnode-badge">${cols.length}</span>
      </div>
      <div class="tnode-body">${rows}</div>
    </div>`;
}

function labelText(rel: Relation): string {
  return rel.relationType
    .replace('ONE_TO_ONE', '1:1')
    .replace('ONE_TO_MANY', '1:N')
    .replace('MANY_TO_MANY', 'N:M');
}

@Component({
  selector: 'app-erd-canvas',
  standalone: true,
  template: `
    <div class="canvas-wrap">
      @if (pendingRelation()) {
        <div class="pending-hint">
          Clic en columna destino para conectar · misma tabla para cancelar
        </div>
      }
      <div #container class="canvas-container"></div>
      <div class="zoom-badge">{{ zoomPercent() }}%</div>
    </div>
  `,
  styles: [`
    :host { display:flex; flex:1; min-width:0; min-height:0; }
    .canvas-wrap { position:relative; flex:1; overflow:hidden; background:var(--canvas-bg); user-select:none; }
    .canvas-container { position:absolute; inset:0; width:100%; height:100%; }
    .pending-hint {
      position:absolute; top:16px; left:50%; transform:translateX(-50%); z-index:10;
      padding:8px 20px; background:var(--bg-glass); border:1px solid var(--border-active);
      border-radius:100px; color:var(--primary); font-size:12px; font-family:var(--font-mono);
      pointer-events:none; backdrop-filter:blur(8px);
      box-shadow:0 4px 20px rgba(77,124,255,0.2);
    }
    .zoom-badge {
      position:absolute; bottom:16px; right:16px; padding:5px 12px;
      background:var(--bg-glass); border:1px solid var(--border); border-radius:6px;
      font-size:11px; color:var(--text-secondary); font-family:var(--font-mono);
      backdrop-filter:blur(8px); pointer-events:none;
    }

    /* ── Table node styles (injected into X6 HTML nodes) ── */
    :host ::ng-deep .tnode {
      position:relative; border-radius:10px; overflow:hidden;
      background:var(--bg-surface);
      box-shadow:3px 6px 20px rgba(0,0,0,0.18);
      font-family:'DM Sans', sans-serif;
    }
    :host ::ng-deep .tnode-shadow {
      position:absolute; inset:0; border-radius:10px; pointer-events:none;
    }
    :host ::ng-deep .tnode-glow {
      position:absolute; inset:0; border-radius:10px; pointer-events:none;
    }
    :host ::ng-deep .sel-bar {
      position:absolute; top:0; left:0; right:0; height:3px; z-index:2; border-radius:2px 2px 0 0;
    }
    :host ::ng-deep .tnode-header {
      height:40px; display:flex; align-items:center; justify-content:space-between;
      padding:0 12px; background:var(--bg-elevated);
      border-bottom:1px solid var(--border);
    }
    :host ::ng-deep .tnode-name {
      font-family:'Syne', sans-serif; font-size:12.5px; font-weight:700; letter-spacing:0.02em;
    }
    :host ::ng-deep .tnode-badge {
      background:var(--primary-deep); border:1px solid var(--border-glow);
      border-radius:5px; padding:1px 6px; font-size:9px; font-weight:600;
      color:var(--primary); font-family:'JetBrains Mono', monospace;
    }
    :host ::ng-deep .tnode-body { overflow:hidden; }
    :host ::ng-deep .col-row {
      height:30px; display:flex; align-items:center; gap:6px;
      padding:0 10px; border-bottom:1px solid var(--border-dim);
      cursor:pointer; transition:background 0.1s;
    }
    :host ::ng-deep .col-row:hover { background:rgba(77,124,255,0.06) !important; }
    :host ::ng-deep .col-pk {
      font-size:8px; font-weight:700; font-family:'JetBrains Mono', monospace;
      color:#fbbf24; background:rgba(251,191,36,0.1);
      border:1px solid rgba(251,191,36,0.3); border-radius:3px;
      padding:0 4px; flex-shrink:0;
    }
    :host ::ng-deep .col-name {
      font-size:11.5px; font-family:'JetBrains Mono', monospace; flex:1; overflow:hidden;
      text-overflow:ellipsis; white-space:nowrap;
    }
    :host ::ng-deep .col-nn {
      font-size:9px; font-family:'JetBrains Mono', monospace;
      color:var(--danger); opacity:0.55; flex-shrink:0;
    }
    :host ::ng-deep .col-type {
      font-size:10px; font-style:italic; font-family:'JetBrains Mono', monospace;
      flex-shrink:0;
    }
    :host ::ng-deep .col-port { width:8px; height:8px; flex-shrink:0; }
  `],
})
export class ErdCanvasComponent implements AfterViewInit, OnDestroy {
  @ViewChild('container') containerRef!: ElementRef<HTMLDivElement>;

  editorService = inject(EditorService);
  private tablesApi = inject(TablesApiService);
  private relationsApi = inject(RelationsApiService);

  pendingRelation = signal<{ tableId: string; columnId: string } | null>(null);
  zoomPercent = signal(100);

  private graph: Graph | null = null;
  private moveTimers: Record<string, ReturnType<typeof setTimeout>> = {};
  private destroying = false;
  private injector = inject(Injector);

  tables = computed(() => this.editorService.project()?.tables ?? []);

  ngAfterViewInit(): void {
    setTimeout(() => this.initGraph());

    // React to project changes
    effect(() => {
      const tables = this.tables();
      if (this.graph && !this.destroying) this.syncGraph(tables);
    }, { injector: this.injector, allowSignalWrites: true });
  }

  private initGraph(): void {
    const el = this.containerRef.nativeElement;
    console.log('Container dimensions:', el.offsetWidth, 'x', el.offsetHeight, el.getBoundingClientRect());
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    this.graph = new Graph({
      container: this.containerRef.nativeElement,
      autoResize: true,
      background: { color: 'transparent' },
      grid: {
        visible: true,
        type: 'dot',
        args: { color: isDark ? '#1a2240' : 'rgba(100,116,139,0.45)', thickness: 1.2 },
      },
      mousewheel: { enabled: true, zoomAtMousePosition: true, factor: 1.1, minScale: 0.2, maxScale: 3 },
      panning: { enabled: true, eventTypes: ['leftMouseDown'] },
      connecting: { allowBlank: false, allowMulti: false },
      interacting: { nodeMovable: true, edgeMovable: false },
    });

    this.graph.on('node:moved', ({ node }) => {
      const { x, y } = node.getPosition();
      const tableId = node.id;
      this.editorService.updateTable(tableId, { posX: x, posY: y });
      clearTimeout(this.moveTimers[tableId]);
      this.moveTimers[tableId] = setTimeout(() => {
        this.tablesApi.update(tableId, { posX: x, posY: y }).subscribe();
      }, DEBOUNCE_MS);
    });

    this.graph.on('node:click', ({ node, e }) => {
      const target = e.target as HTMLElement;
      const colRow = target.closest('[data-col-id]') as HTMLElement | null;
      if (colRow) {
        const colId = colRow.dataset['colId']!;
        this.handleColumnClick(node.id, colId);
      } else {
        this.editorService.setSelectedTable(node.id);
        this.refreshNode(node.id);
      }
      e.stopPropagation();
    });

    this.graph.on('blank:click', () => {
      const prev = this.editorService.selectedTableId();
      this.editorService.setSelectedTable(null);
      if (prev) this.refreshNode(prev);
    });

    this.graph.on('scale', ({ sx }) => {
      this.zoomPercent.set(Math.round(sx * 100));
    });

    // Initial render
    this.syncGraph(this.tables());
  }

  private syncGraph(tables: Table[]): void {
    if (!this.graph) return;
    console.log('syncGraph called with', tables.length, 'tables');

    const selectedId = this.editorService.selectedTableId();
    const pendingColId = this.pendingRelation()?.columnId ?? null;
    const pendingTableId = this.pendingRelation()?.tableId ?? null;

    const existingNodeIds = new Set(this.graph.getNodes().map(n => n.id));
    const existingEdgeIds = new Set(this.graph.getEdges().map(e => e.id));
    const incomingTableIds = new Set(tables.map(t => t.id));

    // Remove stale nodes
    existingNodeIds.forEach(id => {
      if (!incomingTableIds.has(id)) this.graph!.removeNode(id);
    });

    // Collect all relations
    const allRelations = tables.flatMap(t => t.relationsFrom ?? []);
    const incomingEdgeIds = new Set(allRelations.map(r => r.id));

    // Remove stale edges
    existingEdgeIds.forEach(id => {
      if (!incomingEdgeIds.has(id)) this.graph!.removeEdge(id);
    });

    // Upsert nodes
    tables.forEach(table => {
      const isSelected = table.id === selectedId;
      const pending = table.id === pendingTableId ? pendingColId : null;
      const html = buildTableHtml(table, isSelected, pending);
      const h = tableHeight(table);

      if (existingNodeIds.has(table.id)) {
        const node = this.graph!.getCellById(table.id) as Node;
        node.setPosition(table.posX, table.posY, { silent: true });
        node.setSize(TABLE_W, h, { silent: true });
        this.setNodeHtml(table.id, html);
      } else {
        this.graph!.addNode({
          id: table.id,
          x: table.posX,
          y: table.posY,
          width: TABLE_W,
          height: h,
          shape: 'html',
        });
        setTimeout(() => this.setNodeHtml(table.id, html));
      }
    });

    // Upsert edges
    const tablesById = new Map(tables.map(t => [t.id, t]));
    allRelations.forEach(rel => {
      if (existingEdgeIds.has(rel.id)) return;

      const src = tablesById.get(rel.sourceTableId);
      const tgt = tablesById.get(rel.targetTableId);
      if (!src || !tgt) return;

      this.graph!.addEdge({
        id: rel.id,
        source: rel.sourceTableId,
        target: rel.targetTableId,
        attrs: {
          line: {
            stroke: '#4d7cff',
            strokeWidth: 1.5,
            strokeDasharray: '6 3',
            targetMarker: {
              name: 'block',
              width: 8,
              height: 6,
              fill: '#4d7cff',
              stroke: 'none',
            },
          },
        },
        labels: [{
          attrs: {
            text: { text: labelText(rel), fill: 'var(--primary)', fontSize: 10, fontFamily: 'JetBrains Mono, monospace', fontWeight: 600 },
            rect: { fill: 'var(--bg-surface)', stroke: 'var(--border)', strokeWidth: 1, rx: 4, ry: 4 },
          },
          position: 0.5,
        }],
        data: { relationId: rel.id },
      });

      // Delete edge on label click
      this.graph!.on('edge:dblclick', ({ edge }) => {
        const id = edge.getData()?.relationId;
        if (id) {
          this.relationsApi.remove(id).subscribe(() => this.editorService.removeRelation(id));
        }
      });
    });
  }

  private setNodeHtml(tableId: string, html: string): void {
    if (!this.graph) return;
    const view = this.graph.findViewByCell(tableId) as any;
    const container = view?.selectors?.foContent as HTMLElement | undefined;
    if (container) container.innerHTML = html;
  }

  private refreshNode(tableId: string): void {
    const table = this.tables().find(t => t.id === tableId);
    if (!table || !this.graph) return;
    const isSelected = this.editorService.selectedTableId() === tableId;
    const pending = this.pendingRelation()?.tableId === tableId ? this.pendingRelation()!.columnId : null;
    this.setNodeHtml(tableId, buildTableHtml(table, isSelected, pending));
  }

  private handleColumnClick(tableId: string, columnId: string): void {
    const pending = this.pendingRelation();

    if (!pending) {
      this.pendingRelation.set({ tableId, columnId });
      this.refreshNode(tableId);
      return;
    }

    if (pending.tableId === tableId) {
      this.pendingRelation.set(null);
      this.refreshNode(tableId);
      return;
    }

    const project = this.editorService.project();
    if (!project) return;

    this.relationsApi.create({
      projectId: project.id,
      relationType: RelationType.ONE_TO_MANY,
      sourceTableId: pending.tableId,
      sourceFieldId: pending.columnId,
      targetTableId: tableId,
      targetFieldId: columnId,
    }).subscribe({
      next: rel => this.editorService.addRelation(rel),
      complete: () => {
        this.pendingRelation.set(null);
        this.refreshNode(pending.tableId);
        this.refreshNode(tableId);
      },
      error: () => {
        this.pendingRelation.set(null);
        this.refreshNode(pending.tableId);
      },
    });
  }

  async exportPng(projectName: string): Promise<void> {
    const el = this.containerRef.nativeElement.closest('.canvas-wrap') as HTMLElement;
    if (!el) return;
    const canvas = await html2canvas(el, { backgroundColor: null, scale: 2, useCORS: true });
    const link = document.createElement('a');
    link.download = `${projectName}-erd.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  exportHtml(projectName: string): void {
    const tables = this.tables();
    const TABLE_W_PX = TABLE_W;
    const ROW_H_PX = ROW_H;
    const HEADER_H_PX = HEADER_H;

    const minX = Math.min(...tables.map(t => t.posX)) - 40;
    const minY = Math.min(...tables.map(t => t.posY)) - 40;
    const maxX = Math.max(...tables.map(t => t.posX + TABLE_W_PX)) + 40;
    const maxY = Math.max(...tables.map(t => t.posY + (HEADER_H_PX + (t.columns?.length ?? 0) * ROW_H_PX + 8))) + 40;
    const W = maxX - minX;
    const H = maxY - minY;

    const relations = tables.flatMap(t => t.relationsFrom ?? []);
    const tablesById = new Map(tables.map(t => [t.id, t]));

    const svgLines = relations.map(rel => {
      const src = tablesById.get(rel.sourceTableId);
      const tgt = tablesById.get(rel.targetTableId);
      if (!src || !tgt) return '';
      const x1 = src.posX - minX + TABLE_W_PX;
      const y1 = src.posY - minY + HEADER_H_PX / 2;
      const x2 = tgt.posX - minX;
      const y2 = tgt.posY - minY + HEADER_H_PX / 2;
      const label = rel.relationType.replace('ONE_TO_ONE','1:1').replace('ONE_TO_MANY','1:N').replace('MANY_TO_MANY','N:M');
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#4d7cff" stroke-width="1.5" stroke-dasharray="6 3" marker-end="url(#arrow)"/>
        <text x="${mx}" y="${my - 6}" text-anchor="middle" font-size="10" fill="#4d7cff" font-family="monospace">${label}</text>`;
    }).join('\n');

    const tableCards = tables.map(t => {
      const cols = t.columns ?? [];
      const h = HEADER_H_PX + cols.length * ROW_H_PX + 8;
      const rows = cols.map(c => `
        <div style="height:30px;display:flex;align-items:center;gap:6px;padding:0 10px;border-bottom:1px solid #1e2a4a;font-size:11px;font-family:monospace">
          ${c.isPrimaryKey ? '<span style="font-size:8px;color:#fbbf24;border:1px solid rgba(251,191,36,0.3);border-radius:3px;padding:0 4px;background:rgba(251,191,36,0.1)">PK</span>' : ''}
          <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#e2e8f0">${c.name}</span>
          ${!c.nullable ? '<span style="font-size:9px;color:rgba(255,77,109,0.6)">NN</span>' : ''}
          <span style="font-size:10px;font-style:italic;color:${typeColor(c.dataType)}">${c.dataType}${c.length ? `(${c.length})` : ''}</span>
        </div>`).join('');
      return `
        <div style="position:absolute;left:${t.posX - minX}px;top:${t.posY - minY}px;width:${TABLE_W_PX}px;height:${h}px;
          background:#131929;border:1.5px solid ${t.color || '#3b6bff'};border-radius:10px;overflow:hidden;
          box-shadow:3px 6px 20px rgba(0,0,0,0.4);font-family:'DM Sans',sans-serif">
          <div style="height:40px;display:flex;align-items:center;justify-content:space-between;padding:0 12px;
            background:#1a2240;border-bottom:1px solid #1e2a4a">
            <span style="font-family:sans-serif;font-size:12.5px;font-weight:700;color:${t.color || '#4d7cff'}">${t.name}</span>
            <span style="font-size:9px;color:#4d7cff;background:rgba(77,124,255,0.1);border:1px solid rgba(77,124,255,0.2);
              border-radius:5px;padding:1px 6px;font-family:monospace">${cols.length}</span>
          </div>
          ${rows}
        </div>`;
    }).join('\n');

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"/>
  <title>${projectName} — ERD</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #0b1120; display: flex; flex-direction: column; min-height: 100vh; font-family: sans-serif; }
    header { padding: 16px 24px; background: #131929; border-bottom: 1px solid #1e2a4a;
      display: flex; align-items: center; gap: 10px; }
    header h1 { font-size: 16px; font-weight: 700; color: #e2e8f0; }
    header span { font-size: 11px; color: #4d7cff; font-family: monospace;
      background: rgba(77,124,255,0.1); border: 1px solid rgba(77,124,255,0.2);
      border-radius: 100px; padding: 3px 10px; }
    .canvas { position: relative; width: ${W}px; height: ${H}px; margin: 32px auto; }
    svg.lines { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
  </style>
</head>
<body>
  <header>
    <h1>${projectName}</h1>
    <span>${tables.length} tabla${tables.length !== 1 ? 's' : ''}</span>
    <span>${relations.length} relación${relations.length !== 1 ? 'es' : ''}</span>
  </header>
  <div class="canvas">
    <svg class="lines">
      <defs>
        <marker id="arrow" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill="#4d7cff"/>
        </marker>
      </defs>
      ${svgLines}
    </svg>
    ${tableCards}
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const link = document.createElement('a');
    link.download = `${projectName}-erd.html`;
    link.href = URL.createObjectURL(blob);
    link.click();
    URL.revokeObjectURL(link.href);
  }

  ngOnDestroy(): void {
    this.destroying = true;
    this.graph?.dispose();
    this.graph = null;
  }
}
