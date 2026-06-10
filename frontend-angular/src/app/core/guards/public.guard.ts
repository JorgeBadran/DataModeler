import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const publicGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const http = inject(HttpClient);

  if (authService.isAuthenticated()) return router.createUrlTree(['/dashboard']);

  // Try silent refresh — if cookie is still valid, redirect to dashboard
  return http
    .post<{ accessToken: string }>('/api/v1/auth/refresh', {}, { withCredentials: true })
    .pipe(
      map(res => {
        authService.setAccessToken(res.accessToken);
        return router.createUrlTree(['/dashboard']);
      }),
      catchError(() => of(true))
    );
};
