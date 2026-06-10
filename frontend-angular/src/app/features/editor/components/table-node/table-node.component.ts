import { Component, Input, Output, EventEmitter, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { Table, Column } from '../../../../shared/models';
import { CanvasService } from '../../services/canvas.service';

const TYPE_COLORS: Record<string, string> = {
  INTEGER: '#60a5fa', BIGINT: '#60a5fa', SMALLINT: '#60a5fa', NUMERIC: '#60a5fa',
  FLOAT: '#60a5fa', DOUBLE: '#60a5fa', DECIMAL: '#60a5fa', REAL: '#60a5fa',
  VARCHAR: '#34d399', CHAR: '#34d399', TEXT: '#34d399', BLOB: '#34d399',
  BOOLEAN: '#f59e0b',
  DATE: '#a78bfa', DATETIME: '#a78bfa', TIMESTAMP: '#a78bfa',
  UUID: '#fb923c',
  JSON: '#f472b6',
};

@Component({
  selector: '[app-table-node]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  styles: [`:host { filter: drop-shadow(0 4px 16px rgba(0,0,0,0.12)); }`],
  template: `
    <g [attr.transform]="'translate(' + table.posX + ',' + table.posY + ')'"
      style="cursor:grab"
      (mousedown)="onMouseDown($event)"
      (click)="onClick($event)">

      <!-- Drop shadow -->
      <rect x="3" y="6" [attr.width]="W" [attr.height]="h" rx="10" fill="rgba(0,0,0,0.18)"/>

      <!-- Glow when selected -->
      @if (selected) {
        <rect [attr.width]="W" [attr.height]="h" rx="10" fill="none"
          [attr.stroke]="accentColor + '40'" stroke-width="6"/>
      }

      <!-- Body -->
      <rect [attr.width]="W" [attr.height]="h" rx="10"
        fill="var(--bg-surface)"
        [attr.stroke]="selected ? accentColor : 'var(--border)'"
        [attr.stroke-width]="selected ? 2 : 1.5"/>

      <!-- Selected glow outline -->
      @if (selected) {
        <rect [attr.width]="W" height="3" rx="2" [attr.fill]="accentColor"/>
      }

      <!-- Header bg -->
      <rect [attr.width]="W" [attr.height]="HEADER_H" rx="10" fill="var(--bg-elevated)"/>
      <rect [attr.y]="HEADER_H - 10" [attr.width]="W" height="10" fill="var(--bg-elevated)"/>
      <line x1="0" [attr.y1]="HEADER_H" [attr.x2]="W" [attr.y2]="HEADER_H" stroke="var(--border)" stroke-width="1"/>

      <!-- Table name -->
      <text [attr.x]="14" [attr.y]="HEADER_H / 2 + 1" dominant-baseline="middle"
        [attr.fill]="selected ? accentColor : 'var(--text-primary)'"
        font-size="12.5" font-weight="700" font-family="Syne, sans-serif" letter-spacing="0.02em">
        {{ table.name }}
      </text>

      <!-- Column count badge -->
      <rect [attr.x]="W - 34" [attr.y]="(HEADER_H - 17) / 2" width="26" height="17" rx="5"
        fill="var(--primary-deep)" stroke="var(--border-glow)" stroke-width="1"/>
      <text [attr.x]="W - 21" [attr.y]="HEADER_H / 2 + 1" text-anchor="middle" dominant-baseline="middle"
        fill="var(--primary)" font-size="9" font-weight="600" font-family="JetBrains Mono, monospace">
        {{ table.columns?.length || 0 }}
      </text>

      <!-- Columns -->
      @for (col of table.columns; track col.id; let i = $index) {
        <g [attr.transform]="'translate(0,' + (HEADER_H + i * ROW_H) + ')'"
          style="cursor:pointer"
          (click)="onColumnClick($event, col)">

          @if (i % 2 === 0) {
            <rect [attr.width]="W" [attr.height]="ROW_H" fill="rgba(255,255,255,0.015)"/>
          }
          @if (col.id === pendingColumnId) {
            <rect [attr.width]="W" [attr.height]="ROW_H" fill="rgba(77,124,255,0.12)"/>
          }

          @if (col.isPrimaryKey) {
            <rect x="10" [attr.y]="(ROW_H - 14) / 2" width="20" height="14" rx="3"
              fill="rgba(251,191,36,0.1)" stroke="rgba(251,191,36,0.3)" stroke-width="1"/>
            <text x="20" [attr.y]="ROW_H / 2 + 1" text-anchor="middle" dominant-baseline="middle"
              fill="#fbbf24" font-size="8" font-weight="700" font-family="JetBrains Mono, monospace">PK</text>
          }

          <text [attr.x]="col.isPrimaryKey ? 38 : 14" [attr.y]="ROW_H / 2 + 1" dominant-baseline="middle"
            [attr.fill]="col.id === pendingColumnId ? 'var(--primary)' : 'var(--text-primary)'"
            font-size="11.5" font-family="JetBrains Mono, monospace">
            {{ col.name }}
          </text>

          @if (!col.nullable) {
            <text [attr.x]="W - 54" [attr.y]="ROW_H / 2 + 1" text-anchor="end" dominant-baseline="middle"
              fill="var(--danger)" font-size="9" font-family="JetBrains Mono, monospace" opacity="0.55">NN</text>
          }

          <text [attr.x]="W - 16" [attr.y]="ROW_H / 2 + 1" text-anchor="end" dominant-baseline="middle"
            [attr.fill]="typeColor(col)" font-size="10" font-style="italic" font-family="JetBrains Mono, monospace">
            {{ col.dataType }}{{ col.length ? '(' + col.length + ')' : '' }}
          </text>

          <circle [attr.cx]="W - 5" [attr.cy]="ROW_H / 2" r="4"
            [attr.fill]="col.id === pendingColumnId ? 'var(--primary)' : 'var(--bg-elevated)'"
            [attr.stroke]="col.id === pendingColumnId ? 'var(--primary)' : 'var(--border)'"
            stroke-width="1.5"/>

          <line x1="14" [attr.y1]="ROW_H" [attr.x2]="W - 14" [attr.y2]="ROW_H" stroke="var(--border-dim)" stroke-width="1"/>
        </g>
      }
    </g>
  `,
})
export class TableNodeComponent {
  @Input({ required: true }) table!: Table;
  @Input() selected = false;
  @Input() pendingColumnId: string | null = null;
  @Output() tableMouseDown = new EventEmitter<MouseEvent>();
  @Output() columnClick = new EventEmitter<Column>();

  private cs = inject(CanvasService);

  readonly W = this.cs.TABLE_W;
  readonly HEADER_H = this.cs.HEADER_H;
  readonly ROW_H = this.cs.ROW_H;

  get h(): number {
    return this.cs.tableHeight(this.table);
  }

  get accentColor(): string {
    return this.table.color || '#3b6bff';
  }

  typeColor(col: Column): string {
    return TYPE_COLORS[col.dataType?.toUpperCase()] || '#6878a8';
  }

  onMouseDown(e: MouseEvent): void {
    this.tableMouseDown.emit(e);
  }

  onClick(e: MouseEvent): void {
    e.stopPropagation();
  }

  onColumnClick(e: MouseEvent, col: Column): void {
    e.stopPropagation();
    this.columnClick.emit(col);
  }
}
