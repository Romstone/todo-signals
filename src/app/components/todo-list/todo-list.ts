import { Component, computed, input, output } from '@angular/core';
import { ToDoList } from '../../models/todo.models';
import { TodoItem } from "../todo-item/todo-item";

@Component({
  imports: [TodoItem],
  selector: 'app-todo-list',
  styleUrl: './todo-list.scss',
  templateUrl: './todo-list.html',
})
export class TodoList {
  todoList = input.required<ToDoList>();

  newTodo = output<string>();
  isChecked = output<number>();
  deleteList = output<void>();
  deleteTodo = output<number>();

  isCompleted = computed(() => {
    const todos = this.todoList().todos;
    return todos.length > 0 && todos.every(todo => todo.isCompleted);
  });

  onNewTodoClick(): void {
    const newTodo = prompt('What task you wanna add?');

    if (!newTodo?.trim()) return;

    this.newTodo.emit(newTodo.trim());
  }

  onCheckboxClick(todoId: number): void {
    this.isChecked.emit(todoId);
  }

  onDeleteTodoListClick(): void {
    this.deleteList.emit();
  }

  onDeleteTodoClick(todoId: number): void {
    this.deleteTodo.emit(todoId);
  }
}
