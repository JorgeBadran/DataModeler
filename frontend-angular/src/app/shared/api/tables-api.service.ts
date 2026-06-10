import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Table, CreateTableRequest, UpdateTableRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class TablesApiService {
  private http = inject(HttpClient);

  getByProject(projectId: string): Observable<Table[]> {
    return this.http.get<Table[]>(`/api/v1/projects/${projectId}/tables`);
  }

  create(projectId: string, data: CreateTableRequest): Observable<Table> {
    return this.http.post<Table>(`/api/v1/projects/${projectId}/tables`, data);
  }

  update(id: string, data: UpdateTableRequest): Observable<Table> {
    return this.http.patch<Table>(`/api/v1/tables/${id}`, data);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`/api/v1/tables/${id}`);
  }
}
