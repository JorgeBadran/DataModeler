import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
    TestBed.flushEffects();
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('defaults to light theme when no localStorage value', () => {
    expect(service.theme()).toBe('light');
    expect(service.isDark()).toBe(false);
  });

  it('restores theme from localStorage', () => {
    localStorage.setItem('theme', 'dark');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const fresh = TestBed.inject(ThemeService);
    TestBed.flushEffects();
    expect(fresh.theme()).toBe('dark');
  });

  it('toggle() switches from light to dark', () => {
    expect(service.theme()).toBe('light');
    service.toggle();
    TestBed.flushEffects();
    expect(service.theme()).toBe('dark');
    expect(service.isDark()).toBe(true);
  });

  it('toggle() switches from dark back to light', () => {
    service.toggle();
    service.toggle();
    TestBed.flushEffects();
    expect(service.theme()).toBe('light');
  });

  it('applies data-theme attribute to <html>', () => {
    service.toggle();
    TestBed.flushEffects();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    service.toggle();
    TestBed.flushEffects();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('persists theme to localStorage on toggle', () => {
    service.toggle();
    TestBed.flushEffects();
    expect(localStorage.getItem('theme')).toBe('dark');
  });
});
