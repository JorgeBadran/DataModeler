import { TestBed } from '@angular/core/testing';
import { EditorService } from './editor.service';
import { Project, Table, Column, Relation, RelationType } from '../../../shared/models';

const makeColumn = (id: string): Column => ({
  id, name: `col_${id}`, dataType: 'VARCHAR', nullable: true,
  isPrimaryKey: false, isUnique: false, defaultValue: null,
  length: null, isIndex: false, orderPosition: 0, tableId: 't1',
});

const makeTable = (id: string, columns: Column[] = []): Table => ({
  id, name: `table_${id}`, posX: 0, posY: 0, color: '#fff',
  projectId: 'p1', columns, relationsFrom: [], relationsTo: [],
});

const makeProject = (tables: Table[] = []): Project => ({
  id: 'p1', name: 'Test', description: null,
  userId: 'u1', createdAt: '', updatedAt: '', tables,
});

describe('EditorService', () => {
  let service: EditorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EditorService);
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('project starts null', () => {
    expect(service.project()).toBeNull();
  });

  it('setProject sets the project and clears selectedTableId', () => {
    const proj = makeProject();
    service.setProject(proj);
    expect(service.project()).toEqual(proj);
    expect(service.selectedTableId()).toBeNull();
  });

  it('setProject(null) clears project', () => {
    service.setProject(makeProject());
    service.setProject(null);
    expect(service.project()).toBeNull();
  });

  it('setSelectedTable sets the selectedTableId', () => {
    const t = makeTable('t1');
    service.setProject(makeProject([t]));
    service.setSelectedTable('t1');
    expect(service.selectedTableId()).toBe('t1');
    expect(service.selectedTable()).toEqual(t);
  });

  it('selectedTable returns null for unknown id', () => {
    service.setProject(makeProject());
    service.setSelectedTable('unknown');
    expect(service.selectedTable()).toBeNull();
  });

  it('addTable appends table to project', () => {
    service.setProject(makeProject());
    service.addTable(makeTable('t1'));
    expect(service.project()!.tables.length).toBe(1);
    expect(service.project()!.tables[0].id).toBe('t1');
  });

  it('addTable does nothing when project is null', () => {
    service.addTable(makeTable('t1'));
    expect(service.project()).toBeNull();
  });

  it('updateTable patches the matching table', () => {
    service.setProject(makeProject([makeTable('t1')]));
    service.updateTable('t1', { name: 'renamed', posX: 99 });
    const t = service.project()!.tables[0];
    expect(t.name).toBe('renamed');
    expect(t.posX).toBe(99);
  });

  it('updateTable leaves other tables untouched', () => {
    service.setProject(makeProject([makeTable('t1'), makeTable('t2')]));
    service.updateTable('t1', { name: 'changed' });
    expect(service.project()!.tables[1].name).toBe('table_t2');
  });

  it('removeTable removes the correct table', () => {
    service.setProject(makeProject([makeTable('t1'), makeTable('t2')]));
    service.removeTable('t1');
    expect(service.project()!.tables.length).toBe(1);
    expect(service.project()!.tables[0].id).toBe('t2');
  });

  it('removeTable clears selectedTableId when selected table is removed', () => {
    service.setProject(makeProject([makeTable('t1')]));
    service.setSelectedTable('t1');
    service.removeTable('t1');
    expect(service.selectedTableId()).toBeNull();
  });

  it('addColumn appends column to the correct table', () => {
    service.setProject(makeProject([makeTable('t1')]));
    service.addColumn('t1', makeColumn('c1'));
    expect(service.project()!.tables[0].columns.length).toBe(1);
    expect(service.project()!.tables[0].columns[0].id).toBe('c1');
  });

  it('updateColumn patches the matching column', () => {
    service.setProject(makeProject([makeTable('t1', [makeColumn('c1')])]));
    service.updateColumn('t1', 'c1', { isPrimaryKey: true, name: 'id' });
    const col = service.project()!.tables[0].columns[0];
    expect(col.isPrimaryKey).toBe(true);
    expect(col.name).toBe('id');
  });

  it('removeColumn removes the correct column', () => {
    service.setProject(makeProject([makeTable('t1', [makeColumn('c1'), makeColumn('c2')])]));
    service.removeColumn('t1', 'c1');
    const cols = service.project()!.tables[0].columns;
    expect(cols.length).toBe(1);
    expect(cols[0].id).toBe('c2');
  });

  it('addRelation appends to relationsFrom of source table', () => {
    service.setProject(makeProject([makeTable('t1'), makeTable('t2')]));
    const rel: Relation = {
      id: 'r1', projectId: 'p1', relationType: RelationType.ONE_TO_MANY,
      sourceTableId: 't1', targetTableId: 't2', sourceFieldId: null,
      targetFieldId: null, label: null,
    };
    service.addRelation(rel);
    expect(service.project()!.tables[0].relationsFrom.length).toBe(1);
    expect(service.project()!.tables[0].relationsFrom[0].id).toBe('r1');
  });

  it('removeRelation removes from all tables relationsFrom', () => {
    const rel: Relation = {
      id: 'r1', projectId: 'p1', relationType: RelationType.ONE_TO_MANY,
      sourceTableId: 't1', targetTableId: 't2', sourceFieldId: null,
      targetFieldId: null, label: null,
    };
    const t1 = { ...makeTable('t1'), relationsFrom: [rel] };
    service.setProject(makeProject([t1, makeTable('t2')]));
    service.removeRelation('r1');
    expect(service.project()!.tables[0].relationsFrom.length).toBe(0);
  });
});
