import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    jest.useFakeTimers();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToastService);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('starts with empty toasts', () => {
    expect(service.toasts()).toEqual([]);
  });

  it('add() appends a toast with correct type', () => {
    service.add('Operación exitosa', 'success');
    expect(service.toasts().length).toBe(1);
    expect(service.toasts()[0].message).toBe('Operación exitosa');
    expect(service.toasts()[0].type).toBe('success');
  });

  it('add() defaults to error type', () => {
    service.add('Algo salió mal');
    expect(service.toasts()[0].type).toBe('error');
  });

  it('remove() eliminates the correct toast', () => {
    jest.setSystemTime(1000);
    service.add('A', 'success');
    jest.setSystemTime(2000);
    service.add('B', 'warning');
    const id = service.toasts()[0].id;
    service.remove(id);
    expect(service.toasts().length).toBe(1);
    expect(service.toasts()[0].message).toBe('B');
  });

  it('toast auto-removes after 4000ms', fakeAsync(() => {
    service.add('Temporal', 'success');
    expect(service.toasts().length).toBe(1);
    tick(4000);
    expect(service.toasts().length).toBe(0);
  }));

  it('can hold multiple toasts simultaneously', () => {
    jest.setSystemTime(1000);
    service.add('Uno', 'success');
    jest.setSystemTime(2000);
    service.add('Dos', 'error');
    jest.setSystemTime(3000);
    service.add('Tres', 'warning');
    expect(service.toasts().length).toBe(3);
  });
});
