import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TodoItem } from './todo-item';

describe('TodoItem', () => {
  let component: TodoItem;
  let fixture: ComponentFixture<TodoItem>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TodoItem],
    }).compileComponents();

    fixture = TestBed.createComponent(TodoItem);
    fixture.componentRef.setInput('todo', { id: 1, todo: 'Milk', isCompleted: false });
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('emits the todo id when the checkbox changes', () => {
    let emitted: number | undefined;
    component.isChecked.subscribe(id => emitted = id);

    const checkbox: HTMLInputElement = fixture.nativeElement.querySelector('input');
    checkbox.click();

    expect(emitted).toBe(1);
  });

  it('emits the todo id when the delete button is clicked', () => {
    let emitted: number | undefined;
    component.deleteTodo.subscribe(id => emitted = id);

    const deleteButton: HTMLButtonElement = fixture.nativeElement.querySelector('.delete-todo');
    deleteButton.click();

    expect(emitted).toBe(1);
  });
});
