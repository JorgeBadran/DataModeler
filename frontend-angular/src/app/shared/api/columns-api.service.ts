import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Column, CreateColumnRequest, UpdateColumnRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class ColumnsApiService {
  private http = inject(HttpClient);

  create(tableId: string, data: CreateColumnRequest): Observable<Column> {
    return this.http.post<Column>(`/api/v1/tables/${tableId}/columns`, data);
  }

  update(id: string, data: UpdateColumnRequest): Observable<Column> {
    return this.http.patch<Column>(`/api/v1/columns/${id}`, data);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`/api/v1/columns/${id}`);
  }
}
