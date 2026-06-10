import { TestBed } from '@angular/core/testing';
import { CanvasService } from './canvas.service';
import { Table } from '../../../shared/models';

const makeTable = (cols: number = 2): Table => ({
  id: 't1', name: 'users', posX: 100, posY: 200, color: '#fff',
  projectId: 'p1', relationsFrom: [], relationsTo: [],
  columns: Array.from({ length: cols }, (_, i) => ({
    id: `c${i}`, name: `col${i}`, dataType: 'VARCHAR', nullable: true,
    isPrimaryKey: false, isUnique: false, defaultValue: null,
    length: null, isIndex: false, orderPosition: i, tableId: 't1',
  })),
});

describe('CanvasService', () => {
  let service: CanvasService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [CanvasService] });
    service = TestBed.inject(CanvasService);
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('camera starts at origin with zoom 1', () => {
    expect(service.camera()).toEqual({ x: 0, y: 0, zoom: 1 });
  });

  // ── screenToWorld ─────────────────────────────────────────────
  it('screenToWorld at zoom 1 maps screen coords directly minus camera offset', () => {
    const result = service.screenToWorld(150, 250);
    expect(result).toEqual({ x: 150, y: 250 });
  });

  it('screenToWorld accounts for camera pan', () => {
    service.startDragCanvas({ clientX: 0, clientY: 0 } as MouseEvent);
    service.onMouseMove({ clientX: 50, clientY: 30 } as MouseEvent, () => {});
    service.onMouseUp();
    const cam = service.camera();
    const result = service.screenToWorld(100, 100);
    expect(result.x).toBeCloseTo((100 - cam.x) / cam.zoom);
    expect(result.y).toBeCloseTo((100 - cam.y) / cam.zoom);
  });

  // ── startDragCanvas / onMouseMove / onMouseUp ─────────────────
  it('startDragCanvas + onMouseMove pans the camera', () => {
    service.startDragCanvas({ clientX: 0, clientY: 0 } as MouseEvent);
    service.onMouseMove({ clientX: 100, clientY: 50 } as MouseEvent, () => {});
    expect(service.camera().x).toBeCloseTo(100);
    expect(service.camera().y).toBeCloseTo(50);
  });

  it('onMouseUp stops dragging', () => {
    service.startDragCanvas({ clientX: 0, clientY: 0 } as MouseEvent);
    service.onMouseUp();
    service.onMouseMove({ clientX: 999, clientY: 999 } as MouseEvent, () => {});
    expect(service.camera().x).toBe(0);
  });

  // ── startDragTable ────────────────────────────────────────────
  it('startDragTable + onMouseMove calls onTableMove with new position', () => {
    const moved: Array<{ id: string; x: number; y: number }> = [];
    const e = { clientX: 0, clientY: 0, stopPropagation: () => {} } as any;
    service.startDragTable(e, 't1', 100, 200);
    service.onMouseMove(
      { clientX: 30, clientY: 40 } as MouseEvent,
      (id, x, y) => moved.push({ id, x, y })
    );
    expect(moved.length).toBe(1);
    expect(moved[0].id).toBe('t1');
    expect(moved[0].x).toBeCloseTo(130);
    expect(moved[0].y).toBeCloseTo(240);
  });

  // ── getColumnPort ─────────────────────────────────────────────
  it('getColumnPort returns right edge x of table', () => {
    const table = makeTable(3);
    const port = service.getColumnPort(table, 'c0');
    expect(port.x).toBe(table.posX + service.TABLE_W);
  });

  it('getColumnPort y is centered in correct row', () => {
    const table = makeTable(3);
    const port = service.getColumnPort(table, 'c1');
    const expectedY = table.posY + service.HEADER_H + 1 * service.ROW_H + service.ROW_H / 2;
    expect(port.y).toBe(expectedY);
  });

  it('getColumnPort returns y at HEADER_H center when column not found', () => {
    const table = makeTable(2);
    const port = service.getColumnPort(table, 'nonexistent');
    expect(port.y).toBe(table.posY + service.HEADER_H + (-1) * service.ROW_H + service.ROW_H / 2);
  });

  // ── tableHeight ───────────────────────────────────────────────
  it('tableHeight = HEADER_H + columns * ROW_H + 8', () => {
    const table = makeTable(4);
    expect(service.tableHeight(table)).toBe(service.HEADER_H + 4 * service.ROW_H + 8);
  });

  it('tableHeight with no columns = HEADER_H + 8', () => {
    const table = makeTable(0);
    expect(service.tableHeight(table)).toBe(service.HEADER_H + 8);
  });

  // ── zoom clamp ────────────────────────────────────────────────
  it('onWheel respects ZOOM_MAX', () => {
    const el = { getBoundingClientRect: () => ({ left: 0, top: 0 }) } as any;
    service.setCanvasEl(el);
    for (let i = 0; i < 50; i++) {
      service.onWheel({ deltaY: -100, clientX: 0, clientY: 0, preventDefault: () => {} } as any);
    }
    expect(service.camera().zoom).toBeLessThanOrEqual(service.ZOOM_MAX);
  });

  it('onWheel respects ZOOM_MIN', () => {
    const el = { getBoundingClientRect: () => ({ left: 0, top: 0 }) } as any;
    service.setCanvasEl(el);
    for (let i = 0; i < 50; i++) {
      service.onWheel({ deltaY: 100, clientX: 0, clientY: 0, preventDefault: () => {} } as any);
    }
    expect(service.camera().zoom).toBeGreaterThanOrEqual(service.ZOOM_MIN);
  });
});
