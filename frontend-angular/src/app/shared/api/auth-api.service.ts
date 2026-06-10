import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SILENT_REQUEST } from '../../core/interceptors/auth.interceptor';
import { AuthResponse, LoginRequest, RegisterRequest, AuthUser } from '../models';

const BASE = '/api/v1/auth';

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private http = inject(HttpClient);

  login(data: LoginRequest): Observable<AuthResponse & { user: AuthUser }> {
    return this.http.post<AuthResponse & { user: AuthUser }>(`${BASE}/login`, data, {
      context: new HttpContext().set(SILENT_REQUEST, true),
    });
  }

  register(data: RegisterRequest): Observable<AuthResponse & { user: AuthUser }> {
    return this.http.post<AuthResponse & { user: AuthUser }>(`${BASE}/register`, data);
  }

  refresh(): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${BASE}/refresh`, {});
  }

  logout(): Observable<unknown> {
    return this.http.post(`${BASE}/logout`, {});
  }
}
