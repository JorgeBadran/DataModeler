import { TestBed } from '@angular/core/testing';
import { provideRouter, UrlTree } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { authGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';
import { Component } from '@angular/core';
import { firstValueFrom } from 'rxjs';

@Component({ standalone: true, template: '' })
class DummyComponent {}

describe('authGuard', () => {
  let authService: AuthService;
  let httpMock: HttpTestingController;

  const runGuard = () =>
    TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'login', component: DummyComponent },
          { path: 'dashboard', component: DummyComponent },
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    authService = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('returns true synchronously when already authenticated', () => {
    authService.setAccessToken('valid_token');
    expect(runGuard()).toBe(true);
  });

  it('returns true after successful silent refresh', async () => {
    const resultPromise = firstValueFrom(runGuard() as any);
    httpMock.expectOne('/api/v1/auth/refresh').flush({ accessToken: 'new_token' });
    const result = await resultPromise;
    expect(result).toBe(true);
    expect(authService.accessToken()).toBe('new_token');
  });

  it('returns UrlTree to /login when refresh fails', async () => {
    const resultPromise = firstValueFrom(runGuard() as any);
    httpMock.expectOne('/api/v1/auth/refresh').flush({}, { status: 401, statusText: 'Unauthorized' });
    const result = await resultPromise;
    expect(result instanceof UrlTree).toBe(true);
    expect((result as UrlTree).toString()).toBe('/login');
  });
});
