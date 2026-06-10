import { TestBed } from '@angular/core/testing';
import { TableNodeComponent } from './table-node.component';
import { CanvasService } from '../../services/canvas.service';
import { Table, Column } from '../../../../shared/models';

const makeColumn = (id: string, dataType = 'VARCHAR', isPK = false): Column => ({
  id, name: id, dataType, nullable: true, isPrimaryKey: isPK,
  isUnique: false, defaultValue: null, length: null, isIndex: false,
  orderPosition: 0, tableId: 't1',
});

const makeTable = (cols: Column[] = []): Table => ({
  id: 't1', name: 'orders', posX: 50, posY: 80, color: '#ff0000',
  projectId: 'p1', columns: cols, relationsFrom: [], relationsTo: [],
});

describe('TableNodeComponent', () => {
  let component: TableNodeComponent;
  let cs: CanvasService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [CanvasService] });
    cs = TestBed.inject(CanvasService);
    component = TestBed.runInInjectionContext(() => new TableNodeComponent());
    component.table = makeTable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('W, HEADER_H, ROW_H match CanvasService constants', () => {
    expect(component.W).toBe(cs.TABLE_W);
    expect(component.HEADER_H).toBe(cs.HEADER_H);
    expect(component.ROW_H).toBe(cs.ROW_H);
  });

  it('h delegates to canvasService.tableHeight', () => {
    component.table = makeTable([makeColumn('c1'), makeColumn('c2')]);
    expect(component.h).toBe(cs.tableHeight(component.table));
  });

  it('accentColor falls back to #3b6bff when table has no color', () => {
    component.table = { ...makeTable(), color: '' };
    expect(component.accentColor).toBe('#3b6bff');
  });

  it('accentColor returns table.color when set', () => {
    expect(component.accentColor).toBe('#ff0000');
  });

  it('typeColor returns correct color for INTEGER', () => {
    const col = makeColumn('c1', 'INTEGER');
    expect(component.typeColor(col)).toBe('#60a5fa');
  });

  it('typeColor returns correct color for VARCHAR', () => {
    const col = makeColumn('c1', 'VARCHAR');
    expect(component.typeColor(col)).toBe('#34d399');
  });

  it('typeColor is case-insensitive', () => {
    const col = makeColumn('c1', 'varchar');
    expect(component.typeColor(col)).toBe('#34d399');
  });

  it('typeColor falls back to #6878a8 for unknown type', () => {
    const col = makeColumn('c1', 'CUSTOM_TYPE');
    expect(component.typeColor(col)).toBe('#6878a8');
  });

  it('onMouseDown emits tableMouseDown', () => {
    const spy = jest.spyOn(component.tableMouseDown, 'emit');
    const e = new MouseEvent('mousedown');
    component.onMouseDown(e);
    expect(spy).toHaveBeenCalledWith(e);
  });

  it('onColumnClick emits the column and stops propagation', () => {
    const spy = jest.spyOn(component.columnClick, 'emit');
    const col = makeColumn('c1');
    const stopPropagation = jest.fn();
    const e = { stopPropagation } as any;
    component.onColumnClick(e, col);
    expect(stopPropagation).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith(col);
  });
});
