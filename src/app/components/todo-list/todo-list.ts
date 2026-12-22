import { Component, computed, Input, input, output } from '@angular/core';
import { Options, ToDo, ToDoList } from '../../models/todo.models';
import { TodoItem } from "../todo-item/todo-item";
import { NgClass } from "@angular/common";

@Component({
  imports: [TodoItem, NgClass],
  selector: 'app-todo-list',
  styleUrl: './todo-list.scss',
  templateUrl: './todo-list.html',
})
export class TodoList {
  todoList = input.required<ToDoList>();
  option = input.required<Options>();

  newTodo = output<string>();
  isChecked = output<number>();
  deleteList = output<void>();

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
}
