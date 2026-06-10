import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Relation, CreateRelationRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class RelationsApiService {
  private http = inject(HttpClient);

  create(data: CreateRelationRequest): Observable<Relation> {
    return this.http.post<Relation>('/api/v1/relations', data);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`/api/v1/relations/${id}`);
  }
}
