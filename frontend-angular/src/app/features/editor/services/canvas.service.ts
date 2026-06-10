import { Injectable, signal } from '@angular/core';
import { Camera, DragState, Table } from '../../../shared/models';

@Injectable()
export class CanvasService {
  readonly TABLE_W = 240;
  readonly HEADER_H = 40;
  readonly ROW_H = 30;
  readonly ZOOM_MIN = 0.2;
  readonly ZOOM_MAX = 3;

  private _camera = signal<Camera>({ x: 0, y: 0, zoom: 1 });
  private _dragging: DragState | null = null;
  private _canvasEl: HTMLElement | null = null;

  readonly camera = this._camera.asReadonly();

  setCanvasEl(el: HTMLElement): void {
    this._canvasEl = el;
  }

  screenToWorld(sx: number, sy: number): { x: number; y: number } {
    const { x, y, zoom } = this._camera();
    return { x: (sx - x) / zoom, y: (sy - y) / zoom };
  }

  onWheel(e: WheelEvent): void {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    this._camera.update(c => {
      const newZoom = Math.min(Math.max(c.zoom * factor, this.ZOOM_MIN), this.ZOOM_MAX);
      const rect = this._canvasEl!.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      return {
        zoom: newZoom,
        x: mx - (mx - c.x) * (newZoom / c.zoom),
        y: my - (my - c.y) * (newZoom / c.zoom),
      };
    });
  }

  startDragCanvas(e: MouseEvent): void {
    const c = this._camera();
    this._dragging = { type: 'canvas', startX: e.clientX, startY: e.clientY, origX: c.x, origY: c.y };
  }

  startDragTable(e: MouseEvent, tableId: string, origX: number, origY: number): void {
    e.stopPropagation();
    this._dragging = { type: 'table', tableId, startX: e.clientX, startY: e.clientY, origX, origY };
  }

  onMouseMove(e: MouseEvent, onTableMove: (id: string, x: number, y: number) => void): void {
    if (!this._dragging) return;
    const zoom = this._camera().zoom;
    const dx = (e.clientX - this._dragging.startX) / zoom;
    const dy = (e.clientY - this._dragging.startY) / zoom;

    if (this._dragging.type === 'canvas') {
      this._camera.update(c => ({
        ...c,
        x: this._dragging!.origX + dx * zoom,
        y: this._dragging!.origY + dy * zoom,
      }));
    } else if (this._dragging.type === 'table' && this._dragging.tableId) {
      onTableMove(this._dragging.tableId, this._dragging.origX + dx, this._dragging.origY + dy);
    }
  }

  onMouseUp(): void {
    this._dragging = null;
  }

  getColumnPort(table: Table, fieldId: string): { x: number; y: number } {
    const idx = table.columns.findIndex(c => c.id === fieldId);
    return {
      x: table.posX + this.TABLE_W,
      y: table.posY + this.HEADER_H + idx * this.ROW_H + this.ROW_H / 2,
    };
  }

  tableHeight(table: Table): number {
    return this.HEADER_H + (table.columns?.length ?? 0) * this.ROW_H + 8;
  }
}
