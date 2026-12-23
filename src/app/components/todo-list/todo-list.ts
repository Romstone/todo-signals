import { Component, computed, input, output } from '@angular/core';
import { CdkDragHandle } from '@angular/cdk/drag-drop';
import { LIST_BACKGROUND_COLORS, LIST_FONT_SIZES, ListAppearance, ToDoList } from '../../models/todo.models';
import { TodoItem } from "../todo-item/todo-item";
import { TextPromptDialog } from '../text-prompt-dialog/text-prompt-dialog';

@Component({
  imports: [TodoItem, CdkDragHandle, TextPromptDialog],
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
  appearanceChange = output<Partial<ListAppearance>>();

  backgroundColors = LIST_BACKGROUND_COLORS;
  fontSizes = LIST_FONT_SIZES;
  spiralRings = Array.from({ length: 11 });

  isCompleted = computed(() => {
    const todos = this.todoList().todos;
    return todos.length > 0 && todos.every(todo => todo.isCompleted);
  });

  onNewTodo(text: string): void {
    this.newTodo.emit(text);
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

  onColorChange(backgroundColor: string): void {
    this.appearanceChange.emit({ backgroundColor });
  }

  onFontSizeChange(event: Event): void {
    const fontSize = Number((event.target as HTMLSelectElement).value);
    this.appearanceChange.emit({ fontSize });
  }
}
