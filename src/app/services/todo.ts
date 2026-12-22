import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Auth } from './auth';
import { environment } from '../../environments/environment';
import { ToDoList } from '../models/todo.models';
import { tap } from 'rxjs';

@Service()
export class Todo {
  private http = inject(HttpClient);
  private authService = inject(Auth);

  private url = `${environment.backEndUrl}/TodoList`;
  private id = 1;

  todoLists = signal<ToDoList[]>([]);

  private isLoggedIn(): boolean {
    return Boolean(this.authService.getToken());
  }

  private getHeaders() {
    return { Authorization: `Bearer ${this.authService.getToken()}` };
  }

  loadTodos(): void {
    if (!this.isLoggedIn()) return;

    this.http.get<ToDoList[]>(this.url, { headers: this.getHeaders() })
      .pipe(
        tap(todos => console.log(todos))
      )
      .subscribe(lists => this.todoLists.set(lists));
  }

  addTodoList(name: string): void {
    if (this.isLoggedIn()) {
      this.http.post<boolean>(this.url, { name }, { headers: this.getHeaders() })
        .subscribe(() => this.loadTodos());

      return;
    }

    this.todoLists.update(lists => [...lists, { id: this.id++, name, todos: [] }]);
  }

  addTodo(todoListId: number, text: string): void {
    if (this.isLoggedIn()) {
      this.http.post<boolean>(`${this.url}/todo`, { todoListId, todo: text }, { headers: this.getHeaders() })
        .subscribe(() => this.loadTodos());

      return;
    }

    this.todoLists.update(lists => lists.map(list =>
      list.id === todoListId ? { ...list, todos: [ ...list.todos, { id: this.id++, todo: text, isCompleted: false } ] } : list
    ));
  }

  updateTodo(todoListId: number, todoId: number): void {
    const list = this.todoLists().find(list => list.id === todoListId);
    const todo = list?.todos.find(todo => todo.id === todoId);

    if (!todo) return;

    if (this.isLoggedIn()) {
      this.http.patch<void>(`${this.url}/todo/${todoId}`, 
        { todoListId, todo: todo.todo, isCompleted: !todo.isCompleted },
        { headers: this.getHeaders() }
      )
      .subscribe(() => this.loadTodos());

      return;
    }

    this.todoLists.update(lists => lists.map(list => {
      if (list.id !== todoListId) return list;

      return { ...list, todos: list.todos.map(todo => todo.id === todoId ? { ...todo, isCompleted: !todo.isCompleted } : todo) };
    }));
  }

  deleteTodoList(todoListId: number): void {
    if (this.isLoggedIn()) {
      this.http.delete<void>(`${this.url}/${todoListId}`, { headers: this.getHeaders() })
       .subscribe(() => this.todoLists.update(lists => lists.filter(list => list.id !== todoListId)));

      return;
    }

    this.todoLists.update(lists => lists.filter(list => list.id !== todoListId));
  }

  clearTodos(): void {
    this.todoLists.set([]);
  }
}
