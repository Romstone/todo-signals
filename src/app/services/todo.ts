import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { effect, inject, Service, signal, untracked } from '@angular/core';
import { AuthService } from './auth';
import { environment } from '../../environments/environment';
import { ToDoList } from '../models/todo.models';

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
      error: (error: HttpErrorResponse) => {
        if (error.status === 404) {
          this.todoListsSignal.set([]);
          this.errorSignal.set(null);
          return;
        }
        this.handleError('Could not load your lists.')(error);
      },
    });
  }

  addTodoList(name: string): void {
    if (this.authService.isLoggedIn()) {
      this.http.post<boolean>(this.url, { name }).subscribe({
        next: () => this.loadTodos(),
        error: this.handleError('Could not add the list.'),
      });
      return;
    }

    this.todoListsSignal.update((lists) => [...lists, { id: this.nextLocalId++, name, todos: [] }]);
  }

  addTodo(todoListId: number, text: string): void {
    if (this.authService.isLoggedIn()) {
      this.http.post<boolean>(`${this.url}/todo`, { todoListId, todo: text }).subscribe({
        next: () => this.loadTodos(),
        error: this.handleError('Could not add the todo.'),
      });
      return;
    }

    this.todoListsSignal.update((lists) =>
      lists.map((list) =>
        list.id === todoListId
          ? {
              ...list,
              todos: [...list.todos, { id: this.nextLocalId++, todo: text, isCompleted: false }],
            }
          : list,
      ),
    );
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
      .patch<void>(`${this.url}/todo/${todoId}`, { todoListId, todo: todo.todo, isCompleted })
      .subscribe({
        error: (error: HttpErrorResponse) => {
          this.setCompleted(todoListId, todoId, !isCompleted);
          this.handleError('Could not update the todo.')(error);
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

  private removeList(todoListId: number): void {
    this.todoListsSignal.update((lists) => lists.filter((list) => list.id !== todoListId));
  }

  private handleError(message: string) {
    return (error: HttpErrorResponse): void => {
      if (error.status === 401) return;
      this.errorSignal.set(message);
    };
  }
}
