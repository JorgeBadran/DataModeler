import { Injectable, signal, computed } from '@angular/core';
import { Project, Table, Column, Relation } from '../../../shared/models';

@Injectable({ providedIn: 'root' })
export class EditorService {
  private _project = signal<Project | null>(null);
  private _selectedTableId = signal<string | null>(null);

  readonly project = this._project.asReadonly();
  readonly selectedTableId = this._selectedTableId.asReadonly();
  readonly selectedTable = computed(() =>
    this._project()?.tables.find(t => t.id === this._selectedTableId()) ?? null
  );

  setProject(project: Project | null): void {
    this._project.set(project);
    this._selectedTableId.set(null);
  }

  setSelectedTable(id: string | null): void {
    this._selectedTableId.set(id);
  }

  addTable(table: Table): void {
    this._project.update(p => p ? { ...p, tables: [...p.tables, table] } : p);
  }

  updateTable(id: string, data: Partial<Table>): void {
    this._project.update(p => p ? {
      ...p,
      tables: p.tables.map(t => t.id === id ? { ...t, ...data } : t),
    } : p);
  }

  removeTable(id: string): void {
    this._project.update(p => p ? { ...p, tables: p.tables.filter(t => t.id !== id) } : p);
    if (this._selectedTableId() === id) this._selectedTableId.set(null);
  }

  addColumn(tableId: string, column: Column): void {
    this._project.update(p => p ? {
      ...p,
      tables: p.tables.map(t => t.id === tableId ? { ...t, columns: [...(t.columns ?? []), column] } : t),
    } : p);
  }

  updateColumn(tableId: string, colId: string, data: Partial<Column>): void {
    this._project.update(p => p ? {
      ...p,
      tables: p.tables.map(t => t.id === tableId ? {
        ...t,
        columns: (t.columns ?? []).map(c => c.id === colId ? { ...c, ...data } : c),
      } : t),
    } : p);
  }

  removeColumn(tableId: string, colId: string): void {
    this._project.update(p => p ? {
      ...p,
      tables: p.tables.map(t => t.id === tableId ? {
        ...t,
        columns: (t.columns ?? []).filter(c => c.id !== colId),
      } : t),
    } : p);
  }

  addRelation(relation: Relation): void {
    this._project.update(p => p ? {
      ...p,
      tables: p.tables.map(t => t.id === relation.sourceTableId ? {
        ...t,
        relationsFrom: [...t.relationsFrom, relation],
      } : t),
    } : p);
  }

  removeRelation(relationId: string): void {
    this._project.update(p => p ? {
      ...p,
      tables: p.tables.map(t => ({
        ...t,
        relationsFrom: t.relationsFrom.filter(r => r.id !== relationId),
      })),
    } : p);
  }
}
