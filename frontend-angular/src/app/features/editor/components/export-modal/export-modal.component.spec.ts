import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ExportModalComponent } from './export-modal.component';

Object.defineProperty(navigator, 'clipboard', {
  value: { writeText: jest.fn().mockResolvedValue(undefined) },
  configurable: true,
});

describe('ExportModalComponent', () => {
  let fixture: ComponentFixture<ExportModalComponent>;
  let component: ExportModalComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExportModalComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ExportModalComponent);
    component = fixture.componentInstance;
    component.sql = 'CREATE TABLE users (id INT);';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('lineCount returns correct number of lines', () => {
    component.sql = 'line1\nline2\nline3';
    expect(component.lineCount).toBe(3);
  });

  it('lineCount returns 1 for single-line sql', () => {
    component.sql = 'SELECT 1;';
    expect(component.lineCount).toBe(1);
  });

  it('emits close when overlay clicked', () => {
    const spy = jest.spyOn(component.close, 'emit');
    const overlay = fixture.nativeElement.querySelector('.modal-overlay') as HTMLElement;
    overlay.click();
    expect(spy).toHaveBeenCalled();
  });

  it('handleCopy sets copied to true', () => {
    component.handleCopy();
    expect(component.copied()).toBe(true);
  });

  it('handleCopy calls clipboard with sql', () => {
    const spy = navigator.clipboard.writeText as jest.Mock;
    component.handleCopy();
    expect(spy).toHaveBeenCalledWith('CREATE TABLE users (id INT);');
  });

  it('copied resets to false after 2s', fakeAsync(() => {
    component.handleCopy();
    expect(component.copied()).toBe(true);
    tick(2000);
    expect(component.copied()).toBe(false);
  }));
});
