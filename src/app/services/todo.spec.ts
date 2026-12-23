import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TodoService } from './todo';
import { AuthService } from './auth';
import { environment } from '../../environments/environment';

const url = `${environment.backEndUrl}/TodoList`;

describe('TodoService', () => {
  let service: TodoService;
  let backend: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(TodoService);
    backend = TestBed.inject(HttpTestingController);
    TestBed.tick();
  });

  function logIn(): void {
    TestBed.inject(AuthService).login({ email: 'a@b.c', password: 'x' }).subscribe();
    backend.expectOne(`${environment.backEndUrl}/Auth/login`).flush('the-token');
    TestBed.tick();
  }

  describe('as a guest', () => {
    it('adds lists and todos in memory', () => {
      service.addTodoList('Shopping');
      const listId = service.todoLists()[0].id;
      service.addTodo(listId, 'Milk');

      expect(service.todoLists()[0].todos.map(t => t.todo)).toEqual(['Milk']);
      backend.expectNone(() => true);
    });

    it('gives new guest lists the default look and puts them on top', () => {
      service.addTodoList('First');
      service.addTodoList('Second');

      const [first, second] = service.todoLists();
      expect(first).toMatchObject({ backgroundColor: '#FFFDF5', fontSize: 14, x: null, y: null, zIndex: 1 });
      expect(second.zIndex).toBe(2);
    });

    it('toggles a todo', () => {
      service.addTodoList('Shopping');
      const listId = service.todoLists()[0].id;
      service.addTodo(listId, 'Milk');
      const todoId = service.todoLists()[0].todos[0].id;

      service.toggleTodo(listId, todoId);
      expect(service.todoLists()[0].todos[0].isCompleted).toBe(true);
    });
  });

  describe('when logged in', () => {
    it('replaces guest lists with the server lists on login', () => {
      service.addTodoList('Guest list');
      logIn();
      backend.expectOne(url).flush([{ id: 7, name: 'Server list', todos: [] }]);

      expect(service.todoLists().map(l => l.name)).toEqual(['Server list']);
    });

    it('shows no lists and no error for a user without lists', () => {
      logIn();
      backend.expectOne(url).flush([]);

      expect(service.todoLists()).toEqual([]);
      expect(service.error()).toBeNull();
    });

    it('shows an error when loading the lists fails', () => {
      logIn();
      backend.expectOne(url).flush('', { status: 500, statusText: 'Server Error' });

      expect(service.error()).toBe('Could not load your lists.');
    });

    it('adds the list the server created, without reloading', () => {
      logIn();
      backend.expectOne(url).flush([]);

      service.addTodoList('Groceries');
      const create = backend.expectOne({ method: 'POST', url });
      expect(create.request.body).toEqual({ name: 'Groceries' });
      create.flush({ id: 42, name: 'Groceries', todos: [] }, { status: 201, statusText: 'Created' });

      expect(service.todoLists()).toEqual([{ id: 42, name: 'Groceries', todos: [] }]);
      backend.verify();
    });

    it('adds the todo the server created to the right list, without reloading', () => {
      logIn();
      backend.expectOne(url).flush([
        { id: 1, name: 'A', todos: [] },
        { id: 2, name: 'B', todos: [] },
      ]);

      service.addTodo(2, 'Milk');
      backend
        .expectOne({ method: 'POST', url: `${url}/todo` })
        .flush({ id: 9, todo: 'Milk', isCompleted: false }, { status: 201, statusText: 'Created' });

      expect(service.todoLists()[0].todos).toEqual([]);
      expect(service.todoLists()[1].todos).toEqual([{ id: 9, todo: 'Milk', isCompleted: false }]);
      backend.verify();
    });

    it('rolls a toggle back when the server rejects it', () => {
      logIn();
      backend.expectOne(url).flush([{ id: 1, name: 'L', todos: [{ id: 2, todo: 'T', isCompleted: false }] }]);

      service.toggleTodo(1, 2);
      expect(service.todoLists()[0].todos[0].isCompleted).toBe(true);

      const patch = backend.expectOne(`${url}/todo/2`);
      expect(patch.request.method).toBe('PATCH');
      expect(patch.request.body).toEqual({ isCompleted: true });
      patch.flush('', { status: 500, statusText: 'Server Error' });
      expect(service.todoLists()[0].todos[0].isCompleted).toBe(false);
      expect(service.error()).not.toBeNull();
    });

    it('clears the lists on logout', () => {
      logIn();
      backend.expectOne(url).flush([{ id: 1, name: 'L', todos: [] }]);

      TestBed.inject(AuthService).logout();
      TestBed.tick();
      expect(service.todoLists()).toEqual([]);
    });
  });
});
