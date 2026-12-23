import { Component, computed, inject, signal } from '@angular/core';
import { ListAppearance, Options, ToDoList } from '../../models/todo.models';
import { TodoList } from '../../components/todo-list/todo-list';
import { KeyValuePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { UserService } from '../../services/user';
import { Router } from '@angular/router';
import { TodoService } from '../../services/todo';

@Component({
  imports: [TodoList, KeyValuePipe, FormsModule],
  selector: 'app-home-page',
  styleUrl: './home-page.scss',
  templateUrl: './home-page.html',
})
export class HomePage {
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private todoService = inject(TodoService);
  private router = inject(Router);

  isLoggedIn = this.authService.isLoggedIn;
  currentUserName = this.userService.currentUserName;
  error = this.todoService.error;

  options = Options;
  selectedOption = signal<Options>(Options.All);
  search = signal('');

  todoListsToShow = computed(() => {
    const search = this.search().trim().toLowerCase();
    const option = this.selectedOption();

    return this.todoService
      .todoLists()
      .filter(
        (list) =>
          (search.length < 3 || list.name.toLowerCase().includes(search)) &&
          matchesOption(list, option),
      );
  });

  onAuthClick(): void {
    if (!this.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.authService.logout();
  }

  onAddTodoClick(): void {
    const name = prompt('Name your todo list!');
    if (!name?.trim()) return;

    this.todoService.addTodoList(name.trim());
  }

  addNewTodo(text: string, todoListId: number): void {
    this.todoService.addTodo(todoListId, text);
  }

  completeTodo(todoListId: number, todoId: number): void {
    this.todoService.toggleTodo(todoListId, todoId);
  }

  deleteTodoList(todoListId: number): void {
    this.todoService.deleteTodoList(todoListId);
  }

  deleteTodo(todoListId: number, todoId: number): void {
    this.todoService.deleteTodo(todoListId, todoId);
  }

  changeAppearance(todoListId: number, changes: Partial<ListAppearance>): void {
    this.todoService.updateListAppearance(todoListId, changes);
  }
}

function isListCompleted(list: ToDoList): boolean {
  return list.todos.length > 0 && list.todos.every((todo) => todo.isCompleted);
}

function matchesOption(list: ToDoList, option: Options): boolean {
  switch (option) {
    case Options.Completed:
      return isListCompleted(list);
    case Options.Incomplete:
      return !isListCompleted(list);
    default:
      return true;
  }
}
