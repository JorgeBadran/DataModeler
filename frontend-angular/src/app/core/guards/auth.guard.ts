import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const http = inject(HttpClient);

  if (authService.isAuthenticated()) return true;

  // Token missing (page reload) — try silent refresh via httpOnly cookie
  return http
    .post<{ accessToken: string }>('/api/v1/auth/refresh', {}, { withCredentials: true })
    .pipe(
      map(res => {
        authService.setAccessToken(res.accessToken);
        return true;
      }),
      catchError(() => {
        authService.logout();
        return of(router.createUrlTree(['/login']));
      })
    );
};
