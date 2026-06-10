import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    service = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('isAuthenticated is false initially', () => {
    expect(service.isAuthenticated()).toBe(false);
  });

  it('isAuthenticated becomes true after setAccessToken', () => {
    service.setAccessToken('tok_123');
    expect(service.isAuthenticated()).toBe(true);
    expect(service.accessToken()).toBe('tok_123');
  });

  it('setUser persists user to localStorage', () => {
    const user = { id: '1', email: 'a@b.com', name: 'Ana' };
    service.setUser(user);
    expect(service.user()).toEqual(user);
    expect(JSON.parse(localStorage.getItem('user')!)).toEqual(user);
  });

  it('loadUser restores user from localStorage on init', () => {
    const user = { id: '2', email: 'x@y.com', name: 'X' };
    localStorage.setItem('user', JSON.stringify(user));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fresh = TestBed.inject(AuthService);
    expect(fresh.user()).toEqual(user);
  });

  it('logout clears token, user and navigates to /login', () => {
    service.setAccessToken('tok');
    service.setUser({ id: '1', email: 'a@b.com', name: 'A' });
    const spy = jest.spyOn(router, 'navigate').mockResolvedValue(true);
    service.logout();
    expect(service.isAuthenticated()).toBe(false);
    expect(service.user()).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
    expect(spy).toHaveBeenCalledWith(['/login']);
  });
});
