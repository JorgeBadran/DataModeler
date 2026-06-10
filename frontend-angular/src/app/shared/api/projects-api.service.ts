import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Project, CreateProjectRequest, UpdateProjectRequest } from '../models';

const BASE = '/api/v1/projects';

@Injectable({ providedIn: 'root' })
export class ProjectsApiService {
  private http = inject(HttpClient);

  getAll(): Observable<Project[]> {
    return this.http.get<Project[]>(BASE);
  }

  getOne(id: string): Observable<Project> {
    return this.http.get<Project>(`${BASE}/${id}`);
  }

  create(data: CreateProjectRequest): Observable<Project> {
    return this.http.post<Project>(BASE, data);
  }

  update(id: string, data: UpdateProjectRequest): Observable<Project> {
    return this.http.patch<Project>(`${BASE}/${id}`, data);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${BASE}/${id}`);
  }

  exportSql(id: string): Observable<{ sql: string }> {
    return this.http.get<{ sql: string }>(`${BASE}/${id}/export/sql`);
  }
}
