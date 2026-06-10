import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthUser } from '../../shared/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private router = inject(Router);

  private _accessToken = signal<string | null>(null);
  private _user = signal<AuthUser | null>(this.loadUser());

  readonly accessToken = this._accessToken.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => !!this._accessToken());

  private loadUser(): AuthUser | null {
    try {
      const raw = localStorage.getItem('user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  setAccessToken(token: string): void {
    this._accessToken.set(token);
  }

  setUser(user: AuthUser): void {
    this._user.set(user);
    localStorage.setItem('user', JSON.stringify(user));
  }

  logout(): void {
    this._accessToken.set(null);
    this._user.set(null);
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}
