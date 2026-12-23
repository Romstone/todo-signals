import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { CdkDrag, CdkDragEnd } from '@angular/cdk/drag-drop';
import { ListAppearance, Options, Position, ToDoList } from '../../models/todo.models';
import { TodoList } from '../../components/todo-list/todo-list';
import { TextPromptDialog } from '../../components/text-prompt-dialog/text-prompt-dialog';
import { KeyValuePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { UserService } from '../../services/user';
import { Router } from '@angular/router';
import { TodoService } from '../../services/todo';

const LIST_WIDTH = 356;
const LIST_HEIGHT = 300;
const BOARD_ROOM_BELOW = 600;

@Component({
  imports: [TodoList, KeyValuePipe, FormsModule, CdkDrag, TextPromptDialog],
  selector: 'app-home-page',
  styleUrl: './home-page.scss',
  templateUrl: './home-page.html',
})
export class HomePage {
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private todoService = inject(TodoService);
  private router = inject(Router);

  private board = viewChild.required<ElementRef<HTMLElement>>('board');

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

  boardHeight = computed(
    () => Math.max(0, ...this.todoService.todoLists().map((list) => list.y)) + BOARD_ROOM_BELOW,
  );

  onAuthClick(): void {
    if (!this.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.authService.logout();
  }

  addTodoList(name: string): void {
    this.todoService.addTodoList(name, this.centerOfScreen());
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
    this.todoService.updateList(todoListId, changes);
  }

  bringToFront(todoListId: number): void {
    this.todoService.bringToFront(todoListId);
  }

  onListDropped(todoListId: number, event: CdkDragEnd): void {
    const { x, y } = event.source.getFreeDragPosition();
    this.todoService.saveListPlacement(todoListId, { x: Math.round(x), y: Math.round(y) });
  }

  private centerOfScreen(): Position {
    const board = this.board().nativeElement.getBoundingClientRect();
    const x = window.innerWidth / 2 - board.left - LIST_WIDTH / 2;
    const y = window.innerHeight / 2 - board.top - LIST_HEIGHT / 2;

    return {
      x: Math.round(Math.max(0, Math.min(x, board.width - LIST_WIDTH))),
      y: Math.round(Math.max(0, y)),
    };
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
