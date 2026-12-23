import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { effect, inject, Service, signal, untracked } from '@angular/core';
import { AuthService } from './auth';
import { environment } from '../../environments/environment';
import { DEFAULT_LIST_APPEARANCE, ListSettings, Position, ToDo, ToDoList } from '../models/todo.models';

@Service()
export class TodoService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  private url = `${environment.backEndUrl}/TodoList`;
  private nextLocalId = 1;

  private readonly todoListsSignal = signal<ToDoList[]>([]);
  readonly todoLists = this.todoListsSignal.asReadonly();

  private readonly errorSignal = signal<string | null>(null);
  readonly error = this.errorSignal.asReadonly();

  constructor() {
    effect(() => {
      const isLoggedIn = this.authService.isLoggedIn();
      untracked(() => (isLoggedIn ? this.loadTodos() : this.clearTodos()));
    });
  }

  loadTodos(): void {
    if (!this.authService.isLoggedIn()) return;

    this.http.get<ToDoList[]>(this.url).subscribe({
      next: (lists) => {
        this.todoListsSignal.set(lists);
        this.errorSignal.set(null);
      },
      error: this.handleError('Could not load your lists.'),
    });
  }

  addTodoList(name: string, position: Position): void {
    if (this.authService.isLoggedIn()) {
      this.http.post<ToDoList>(this.url, { name, x: position.x, y: position.y }).subscribe({
        next: (createdList) => this.appendList(createdList),
        error: this.handleError('Could not add the list.'),
      });
      return;
    }

    const highestZIndex = Math.max(0, ...this.todoListsSignal().map((list) => list.zIndex));
    this.appendList({
      id: this.nextLocalId++,
      name,
      ...DEFAULT_LIST_APPEARANCE,
      x: position.x,
      y: position.y,
      zIndex: highestZIndex + 1,
      todos: [],
    });
  }

  addTodo(todoListId: number, text: string): void {
    if (this.authService.isLoggedIn()) {
      this.http.post<ToDo>(`${this.url}/todo`, { todoListId, todo: text }).subscribe({
        next: (createdTodo) => this.appendTodo(todoListId, createdTodo),
        error: this.handleError('Could not add the todo.'),
      });
      return;
    }

    this.appendTodo(todoListId, { id: this.nextLocalId++, todo: text, isCompleted: false });
  }

  toggleTodo(todoListId: number, todoId: number): void {
    const todo = this.todoListsSignal()
      .find((list) => list.id === todoListId)
      ?.todos.find((todo) => todo.id === todoId);

    if (!todo) return;

    const isCompleted = !todo.isCompleted;
    this.setCompleted(todoListId, todoId, isCompleted);

    if (!this.authService.isLoggedIn()) return;

    this.http
      .patch<ToDo>(`${this.url}/todo/${todoId}`, { isCompleted })
      .subscribe({
        error: (error: HttpErrorResponse) => {
          this.setCompleted(todoListId, todoId, !isCompleted);
          this.handleError('Could not update the todo.')(error);
        },
      });
  }

  bringToFront(todoListId: number): void {
    const lists = this.todoListsSignal();
    const list = lists.find((list) => list.id === todoListId);
    if (!list) return;

    const highestOtherZIndex = Math.max(
      0,
      ...lists.filter((other) => other.id !== todoListId).map((other) => other.zIndex),
    );
    if (list.zIndex > highestOtherZIndex) return;

    this.mergeIntoList(todoListId, { zIndex: highestOtherZIndex + 1 });
  }

  saveListPlacement(todoListId: number, position: Position): void {
    const list = this.todoListsSignal().find((list) => list.id === todoListId);
    if (!list) return;

    this.updateList(todoListId, { x: position.x, y: position.y, zIndex: list.zIndex });
  }

  updateList(todoListId: number, changes: Partial<ListSettings>): void {
    const list = this.todoListsSignal().find((list) => list.id === todoListId);
    if (!list) return;

    const previous = Object.fromEntries(
      Object.keys(changes).map((key) => [key, list[key as keyof ListSettings]]),
    ) as Partial<ListSettings>;
    this.mergeIntoList(todoListId, changes);

    if (!this.authService.isLoggedIn()) return;

    this.http.patch<ToDoList>(`${this.url}/${todoListId}`, changes).subscribe({
      error: (error: HttpErrorResponse) => {
        this.mergeIntoList(todoListId, previous);
        this.handleError('Could not save the list settings.')(error);
      },
    });
  }

  deleteTodoList(todoListId: number): void {
    if (this.authService.isLoggedIn()) {
      this.http.delete<void>(`${this.url}/${todoListId}`).subscribe({
        next: () => this.removeList(todoListId),
        error: this.handleError('Could not delete the list.'),
      });
      return;
    }

    this.removeList(todoListId);
  }

  deleteTodo(todoListId: number, todoId: number): void {
    if (this.authService.isLoggedIn()) {
      this.http.delete<void>(`${this.url}/todo/${todoId}`).subscribe({
        next: () => this.removeTodo(todoListId, todoId),
        error: this.handleError('Could not delete the todo.'),
      });
      return;
    }

    this.removeTodo(todoListId, todoId);
  }

  clearTodos(): void {
    this.todoListsSignal.set([]);
    this.errorSignal.set(null);
  }

  private setCompleted(todoListId: number, todoId: number, isCompleted: boolean): void {
    this.todoListsSignal.update((lists) =>
      lists.map((list) =>
        list.id !== todoListId
          ? list
          : {
              ...list,
              todos: list.todos.map((todo) =>
                todo.id === todoId ? { ...todo, isCompleted } : todo,
              ),
            },
      ),
    );
  }

  private mergeIntoList(todoListId: number, changes: Partial<ToDoList>): void {
    this.todoListsSignal.update((lists) =>
      lists.map((list) => (list.id === todoListId ? { ...list, ...changes } : list)),
    );
  }

  private appendList(list: ToDoList): void {
    this.todoListsSignal.update((lists) => [...lists, list]);
  }

  private appendTodo(todoListId: number, todo: ToDo): void {
    this.todoListsSignal.update((lists) =>
      lists.map((list) => (list.id === todoListId ? { ...list, todos: [...list.todos, todo] } : list)),
    );
  }

  private removeList(todoListId: number): void {
    this.todoListsSignal.update((lists) => lists.filter((list) => list.id !== todoListId));
  }

  private removeTodo(todoListId: number, todoId: number): void {
    this.todoListsSignal.update((lists) =>
      lists.map((list) =>
        list.id === todoListId ? { ...list, todos: list.todos.filter((todo) => todo.id !== todoId) } : list,
      ),
    );
  }

  private handleError(message: string) {
    return (error: HttpErrorResponse): void => {
      if (error.status === 401) return;
      this.errorSignal.set(message);
    };
  }
}
