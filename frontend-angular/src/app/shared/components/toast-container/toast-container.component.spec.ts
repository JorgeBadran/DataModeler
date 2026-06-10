import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastContainerComponent } from './toast-container.component';
import { ToastService } from '../../../core/services/toast.service';

describe('ToastContainerComponent', () => {
  let fixture: ComponentFixture<ToastContainerComponent>;
  let toastService: ToastService;

  beforeEach(async () => {
    jest.useFakeTimers();
    await TestBed.configureTestingModule({
      imports: [ToastContainerComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ToastContainerComponent);
    toastService = TestBed.inject(ToastService);
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders no toasts initially', () => {
    const toasts = fixture.nativeElement.querySelectorAll('.toast');
    expect(toasts.length).toBe(0);
  });

  it('renders a toast when service adds one', () => {
    toastService.add('Éxito', 'success');
    fixture.detectChanges();
    const toasts = fixture.nativeElement.querySelectorAll('.toast');
    expect(toasts.length).toBe(1);
    expect(toasts[0].textContent).toContain('Éxito');
  });

  it('renders correct number of toasts', () => {
    jest.setSystemTime(1000);
    toastService.add('A', 'success');
    jest.setSystemTime(2000);
    toastService.add('B', 'error');
    jest.setSystemTime(3000);
    toastService.add('C', 'warning');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.toast').length).toBe(3);
  });

  it('removes toast when close button clicked', () => {
    toastService.add('Eliminar', 'error');
    fixture.detectChanges();
    const closeBtn = fixture.nativeElement.querySelector('.toast-close') as HTMLButtonElement;
    closeBtn.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.toast').length).toBe(0);
  });

  it('applies correct CSS class per toast type', () => {
    jest.setSystemTime(1000);
    toastService.add('error msg', 'error');
    jest.setSystemTime(2000);
    toastService.add('success msg', 'success');
    jest.setSystemTime(3000);
    toastService.add('warning msg', 'warning');
    fixture.detectChanges();
    const toasts = fixture.nativeElement.querySelectorAll('.toast') as NodeListOf<HTMLElement>;
    expect(toasts[0].classList).toContain('toast-error');
    expect(toasts[1].classList).toContain('toast-success');
    expect(toasts[2].classList).toContain('toast-warning');
  });
});
