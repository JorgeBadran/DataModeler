import {
  HttpInterceptorFn,
  HttpContextToken,
  HttpRequest,
  HttpHandlerFn,
  HttpClient,
  HttpBackend,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const SILENT_REQUEST = new HttpContextToken<boolean>(() => false);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const toastService = inject(ToastService);
  const backend = inject(HttpBackend);

  const authReq = attachToken(req, authService.accessToken());

  return next(authReq).pipe(
    catchError(error => {
      const isAuthRoute = req.url.includes('/auth/');
      const isRetry = (req as any)['_retry'];

      if (error.status === 401 && !isAuthRoute && !isRetry) {
        // Use HttpBackend to bypass this interceptor for the refresh call
        const rawHttp = new HttpClient(backend);
        return rawHttp
          .post<{ accessToken: string }>('/api/v1/auth/refresh', {}, { withCredentials: true })
          .pipe(
            switchMap(res => {
              authService.setAccessToken(res.accessToken);
              const retryReq = attachToken(req.clone({ setParams: {} }), res.accessToken);
              Object.defineProperty(retryReq, '_retry', { value: true });
              return next(retryReq);
            }),
            catchError(refreshError => {
              authService.logout();
              return throwError(() => refreshError);
            })
          );
      }

      if (!req.context.get(SILENT_REQUEST)) {
        const msg = error.error?.message;
        const text = Array.isArray(msg) ? msg[0] : (msg ?? 'Error inesperado');
        toastService.add(text, 'error');
      }

      return throwError(() => error);
    })
  );
};

function attachToken(req: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> {
  const updates: Parameters<typeof req.clone>[0] = { withCredentials: true };
  if (token) {
    updates.setHeaders = { Authorization: `Bearer ${token}` };
  }
  return req.clone(updates);
}
