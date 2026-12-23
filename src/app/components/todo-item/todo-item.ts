import { Component, input, output } from '@angular/core';
import { ToDo } from '../../models/todo.models';

@Component({
  imports: [],
  selector: 'app-todo-item',
  styleUrl: './todo-item.scss',
  templateUrl: './todo-item.html',
})
export class TodoItem {
  todo = input.required<ToDo>();
  isChecked = output<number>();
  deleteTodo = output<number>();

  onCheckboxClick(): void {
    this.isChecked.emit(this.todo().id);
  }

  onDeleteClick(): void {
    this.deleteTodo.emit(this.todo().id);
  }
}
