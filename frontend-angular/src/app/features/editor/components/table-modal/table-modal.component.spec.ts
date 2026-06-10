import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TableModalComponent } from './table-modal.component';

describe('TableModalComponent', () => {
  let fixture: ComponentFixture<TableModalComponent>;
  let component: TableModalComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableModalComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(TableModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('does not emit confirm when name is empty', () => {
    const spy = jest.spyOn(component.confirm, 'emit');
    component.name = '   ';
    component.handleSubmit();
    expect(spy).not.toHaveBeenCalled();
  });

  it('emits confirm with trimmed name when valid', () => {
    const spy = jest.spyOn(component.confirm, 'emit');
    component.name = '  usuarios  ';
    component.handleSubmit();
    expect(spy).toHaveBeenCalledWith('usuarios');
  });

  it('sets saving to true on submit', () => {
    component.name = 'orders';
    component.handleSubmit();
    expect(component.saving()).toBe(true);
  });

  it('emits close when overlay is clicked', () => {
    const spy = jest.spyOn(component.close, 'emit');
    const overlay = fixture.nativeElement.querySelector('.modal-overlay') as HTMLElement;
    overlay.click();
    expect(spy).toHaveBeenCalled();
  });
});
