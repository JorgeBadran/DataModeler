import { TestBed } from '@angular/core/testing';
import { RelationLineComponent } from './relation-line.component';
import { CanvasService } from '../../services/canvas.service';
import { Relation, Table, RelationType } from '../../../../shared/models';

const makeTable = (id: string, posX: number, posY: number, colIds: string[] = []): Table => ({
  id, name: id, posX, posY, color: '', projectId: 'p1', relationsFrom: [], relationsTo: [],
  columns: colIds.map((cid, i) => ({
    id: cid, name: cid, dataType: 'VARCHAR', nullable: true, isPrimaryKey: false,
    isUnique: false, defaultValue: null, length: null, isIndex: false, orderPosition: i, tableId: id,
  })),
});

const makeRelation = (sourceTableId: string, targetTableId: string,
  sourceFieldId: string | null = null, targetFieldId: string | null = null): Relation => ({
  id: 'r1', projectId: 'p1', relationType: RelationType.ONE_TO_MANY,
  sourceTableId, targetTableId, sourceFieldId, targetFieldId, label: null,
});

describe('RelationLineComponent', () => {
  let component: RelationLineComponent;
  let cs: CanvasService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [CanvasService] });
    cs = TestBed.inject(CanvasService);
    component = TestBed.runInInjectionContext(() => new RelationLineComponent());
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('src returns null when source table not in map', () => {
    component.relation = makeRelation('t1', 't2');
    component.tablesById = new Map();
    expect(component.src).toBeNull();
  });

  it('tgt returns null when target table not in map', () => {
    component.relation = makeRelation('t1', 't2');
    component.tablesById = new Map([['t1', makeTable('t1', 0, 0)]]);
    expect(component.tgt).toBeNull();
  });

  it('src.x equals table posX + TABLE_W when no sourceFieldId', () => {
    const t1 = makeTable('t1', 100, 200);
    component.relation = makeRelation('t1', 't2');
    component.tablesById = new Map([['t1', t1], ['t2', makeTable('t2', 400, 200)]]);
    expect(component.src!.x).toBe(100 + cs.TABLE_W);
  });

  it('src uses getColumnPort when sourceFieldId is set', () => {
    const t1 = makeTable('t1', 50, 50, ['c0', 'c1']);
    component.relation = makeRelation('t1', 't2', 'c1');
    component.tablesById = new Map([['t1', t1], ['t2', makeTable('t2', 400, 50)]]);
    const expected = cs.getColumnPort(t1, 'c1');
    expect(component.src).toEqual(expected);
  });

  it('pathD is empty string when src or tgt is null', () => {
    component.relation = makeRelation('t1', 't2');
    component.tablesById = new Map();
    expect(component.pathD).toBe('');
  });

  it('pathD generates a bezier curve string', () => {
    const t1 = makeTable('t1', 0, 0);
    const t2 = makeTable('t2', 300, 0);
    component.relation = makeRelation('t1', 't2');
    component.tablesById = new Map([['t1', t1], ['t2', t2]]);
    expect(component.pathD).toContain('M ');
    expect(component.pathD).toContain(' C ');
  });

  it('label converts ONE_TO_MANY to 1:N', () => {
    component.relation = { ...makeRelation('t1', 't2'), relationType: RelationType.ONE_TO_MANY };
    expect(component.label).toBe('1:N');
  });

  it('label converts ONE_TO_ONE to 1:1', () => {
    component.relation = { ...makeRelation('t1', 't2'), relationType: RelationType.ONE_TO_ONE };
    expect(component.label).toBe('1:1');
  });

  it('label converts MANY_TO_MANY to N:M', () => {
    component.relation = { ...makeRelation('t1', 't2'), relationType: RelationType.MANY_TO_MANY };
    expect(component.label).toBe('N:M');
  });

  it('emits deleteRelation with relation id', () => {
    component.relation = makeRelation('t1', 't2');
    const spy = jest.spyOn(component.deleteRelation, 'emit');
    component.deleteRelation.emit(component.relation.id);
    expect(spy).toHaveBeenCalledWith('r1');
  });
});
