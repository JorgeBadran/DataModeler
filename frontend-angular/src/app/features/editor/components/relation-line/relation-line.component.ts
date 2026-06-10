import { Component, Input, Output, EventEmitter, inject, NO_ERRORS_SCHEMA } from '@angular/core';
import { Relation, Table } from '../../../../shared/models';
import { CanvasService } from '../../services/canvas.service';

@Component({
  selector: '[app-relation-line]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    @if (src && tgt) {
      <g>
        <!-- Glow -->
        <path [attr.d]="pathD" stroke="rgba(77,124,255,0.1)" stroke-width="8" fill="none"/>
        <!-- Main line -->
        <path [attr.d]="pathD" stroke="#4d7cff" stroke-width="1.5" fill="none" stroke-dasharray="6,3" opacity="0.7"/>
        <!-- Source dot -->
        <circle [attr.cx]="src.x" [attr.cy]="src.y" r="4" fill="#4d7cff" opacity="0.9"/>
        <!-- Target dot -->
        <circle [attr.cx]="tgt.x" [attr.cy]="tgt.y" r="4" fill="#39d98a" opacity="0.9"/>
        <!-- Label bg -->
        <rect [attr.x]="midX - 14" [attr.y]="midY - 18" width="28" height="14" rx="4"
          fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1"/>
        <!-- Label text -->
        <text [attr.x]="midX" [attr.y]="midY - 11" text-anchor="middle" dominant-baseline="middle"
          fill="var(--primary)" font-size="10" font-weight="600" font-family="JetBrains Mono, monospace">
          {{ label }}
        </text>
        <!-- Delete circle -->
        <circle [attr.cx]="midX" [attr.cy]="midY + 8" r="8"
          fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1" style="cursor:pointer"
          (click)="deleteRelation.emit(relation.id)"/>
        <text [attr.x]="midX" [attr.y]="midY + 8" text-anchor="middle" dominant-baseline="middle"
          fill="#ff5072" font-size="11" style="cursor:pointer"
          (click)="deleteRelation.emit(relation.id)">×</text>
      </g>
    }
  `,
})
export class RelationLineComponent {
  @Input({ required: true }) relation!: Relation;
  @Input({ required: true }) tablesById!: Map<string, Table>;
  @Output() deleteRelation = new EventEmitter<string>();

  private cs = inject(CanvasService);

  get src(): { x: number; y: number } | null {
    const t = this.tablesById.get(this.relation.sourceTableId);
    if (!t) return null;
    return this.relation.sourceFieldId
      ? this.cs.getColumnPort(t, this.relation.sourceFieldId)
      : { x: t.posX + this.cs.TABLE_W, y: t.posY + this.cs.HEADER_H };
  }

  get tgt(): { x: number; y: number } | null {
    const t = this.tablesById.get(this.relation.targetTableId);
    if (!t) return null;
    return this.relation.targetFieldId
      ? this.cs.getColumnPort(t, this.relation.targetFieldId)
      : { x: t.posX + this.cs.TABLE_W, y: t.posY + this.cs.HEADER_H };
  }

  get pathD(): string {
    if (!this.src || !this.tgt) return '';
    const { x: sx, y: sy } = this.src;
    const { x: tx, y: ty } = this.tgt;
    return `M ${sx} ${sy} C ${sx + 70} ${sy}, ${tx + 70} ${ty}, ${tx} ${ty}`;
  }

  get midX(): number {
    if (!this.src || !this.tgt) return 0;
    return (this.src.x + this.tgt.x) / 2 + 70;
  }

  get midY(): number {
    if (!this.src || !this.tgt) return 0;
    return (this.src.y + this.tgt.y) / 2;
  }

  get label(): string {
    return (this.relation.relationType || '')
      .replace('ONE_TO_ONE', '1:1')
      .replace('ONE_TO_MANY', '1:N')
      .replace('MANY_TO_MANY', 'N:M');
  }
}
