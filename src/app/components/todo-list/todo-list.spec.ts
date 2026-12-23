import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TodoList } from './todo-list';
import { ListAppearance, ToDoList } from '../../models/todo.models';

describe('TodoList', () => {
  let component: TodoList;
  let fixture: ComponentFixture<TodoList>;

  const shopping: ToDoList = {
    id: 1,
    name: 'Shopping',
    backgroundColor: '#FFFDF5',
    fontSize: 14,
    x: null,
    y: null,
    zIndex: 1,
    todos: [],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TodoList],
    }).compileComponents();

    fixture = TestBed.createComponent(TodoList);
    fixture.componentRef.setInput('todoList', shopping);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the list in its own color and font size', () => {
    fixture.componentRef.setInput('todoList', { ...shopping, backgroundColor: '#D6EAF8', fontSize: 20 });
    fixture.detectChanges();

    const container: HTMLElement = fixture.nativeElement.querySelector('.container');
    expect(container.style.backgroundColor).toBe('rgb(214, 234, 248)');
    expect(container.style.fontSize).toBe('20px');
  });

  it('marks the current color and size as selected', () => {
    const checked: HTMLInputElement = fixture.nativeElement.querySelector('input[type=radio]:checked');
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');

    expect(checked.value).toBe('#FFFDF5');
    expect(select.value).toBe('14');
  });

  it('emits the new color when a dot is clicked', () => {
    let emitted: Partial<ListAppearance> | undefined;
    component.appearanceChange.subscribe(changes => emitted = changes);

    const blueDot: HTMLInputElement = fixture.nativeElement.querySelector('input[value="#D6EAF8"]');
    blueDot.click();

    expect(emitted).toEqual({ backgroundColor: '#D6EAF8' });
  });

  it('emits the new font size as a number', () => {
    let emitted: Partial<ListAppearance> | undefined;
    component.appearanceChange.subscribe(changes => emitted = changes);

    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    select.value = '18';
    select.dispatchEvent(new Event('change'));

    expect(emitted).toEqual({ fontSize: 18 });
  });
});
