import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TodoService } from './todo';
import { AuthService } from './auth';
import { environment } from '../../environments/environment';

const url = `${environment.backEndUrl}/TodoList`;
const origin = { x: 0, y: 0 };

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
      service.addTodoList('Shopping', origin);
      const listId = service.todoLists()[0].id;
      service.addTodo(listId, 'Milk');

      expect(service.todoLists()[0].todos.map(t => t.todo)).toEqual(['Milk']);
      backend.expectNone(() => true);
    });

    it('gives new guest lists the default look, the given position, and puts them on top', () => {
      service.addTodoList('First', { x: 300, y: 150 });
      service.addTodoList('Second', origin);

      const [first, second] = service.todoLists();
      expect(first).toMatchObject({ backgroundColor: '#FFFDF5', fontSize: 14, x: 300, y: 150, zIndex: 1 });
      expect(second.zIndex).toBe(2);
    });

    it('brings a list to the front only when another list is above or level with it', () => {
      service.addTodoList('First', origin);
      service.addTodoList('Second', origin);
      const [first, second] = service.todoLists();

      service.bringToFront(second.id);
      expect(service.todoLists()[1].zIndex).toBe(2);

      service.bringToFront(first.id);
      expect(service.todoLists()[0].zIndex).toBe(3);
    });

    it('moves a guest list without calling the server', () => {
      service.addTodoList('First', origin);
      const listId = service.todoLists()[0].id;

      service.saveListPlacement(listId, { x: 120, y: 80 });

      expect(service.todoLists()[0]).toMatchObject({ x: 120, y: 80 });
      backend.expectNone(() => true);
    });

    it('toggles a todo', () => {
      service.addTodoList('Shopping', origin);
      const listId = service.todoLists()[0].id;
      service.addTodo(listId, 'Milk');
      const todoId = service.todoLists()[0].todos[0].id;

      service.toggleTodo(listId, todoId);
      expect(service.todoLists()[0].todos[0].isCompleted).toBe(true);
    });

    it('changes a list\'s look without calling the server', () => {
      service.addTodoList('Shopping', origin);
      const listId = service.todoLists()[0].id;

      service.updateList(listId, { backgroundColor: '#FDE2E4', fontSize: 20 });

      expect(service.todoLists()[0]).toMatchObject({ backgroundColor: '#FDE2E4', fontSize: 20 });
      backend.expectNone(() => true);
    });

    it('deletes a todo without calling the server', () => {
      service.addTodoList('Shopping', origin);
      const listId = service.todoLists()[0].id;
      service.addTodo(listId, 'Milk');
      service.addTodo(listId, 'Bread');
      const milkId = service.todoLists()[0].todos[0].id;

      service.deleteTodo(listId, milkId);

      expect(service.todoLists()[0].todos.map(t => t.todo)).toEqual(['Bread']);
      backend.expectNone(() => true);
    });
  });

  describe('when logged in', () => {
    it('replaces guest lists with the server lists on login', () => {
      service.addTodoList('Guest list', origin);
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

      service.addTodoList('Groceries', { x: 460, y: 200 });
      const create = backend.expectOne({ method: 'POST', url });
      expect(create.request.body).toEqual({ name: 'Groceries', x: 460, y: 200 });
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

    it('removes a todo once the server deletes it', () => {
      logIn();
      backend.expectOne(url).flush([
        { id: 1, name: 'L', todos: [{ id: 2, todo: 'Milk', isCompleted: false }, { id: 3, todo: 'Bread', isCompleted: false }] },
      ]);

      service.deleteTodo(1, 2);
      expect(service.todoLists()[0].todos.length).toBe(2);

      backend.expectOne({ method: 'DELETE', url: `${url}/todo/2` }).flush(null, { status: 204, statusText: 'No Content' });
      expect(service.todoLists()[0].todos.map(t => t.todo)).toEqual(['Bread']);
    });

    it('keeps the todo and shows an error when deleting fails', () => {
      logIn();
      backend.expectOne(url).flush([{ id: 1, name: 'L', todos: [{ id: 2, todo: 'Milk', isCompleted: false }] }]);

      service.deleteTodo(1, 2);
      backend.expectOne(`${url}/todo/2`).flush('', { status: 500, statusText: 'Server Error' });

      expect(service.todoLists()[0].todos.length).toBe(1);
      expect(service.error()).toBe('Could not delete the todo.');
    });

    it('changes the look right away and sends only what changed', () => {
      logIn();
      backend.expectOne(url).flush([{ id: 1, name: 'L', backgroundColor: '#FFFDF5', fontSize: 14, todos: [] }]);

      service.updateList(1, { fontSize: 18 });
      expect(service.todoLists()[0].fontSize).toBe(18);

      const patch = backend.expectOne({ method: 'PATCH', url: `${url}/1` });
      expect(patch.request.body).toEqual({ fontSize: 18 });
      patch.flush({ id: 1, name: 'L', backgroundColor: '#FFFDF5', fontSize: 18, todos: [] });
      expect(service.error()).toBeNull();
    });

    it('puts the old look back when saving fails', () => {
      logIn();
      backend.expectOne(url).flush([{ id: 1, name: 'L', backgroundColor: '#FFFDF5', fontSize: 14, todos: [] }]);

      service.updateList(1, { backgroundColor: '#D6EAF8' });
      backend.expectOne(`${url}/1`).flush('', { status: 500, statusText: 'Server Error' });

      expect(service.todoLists()[0]).toMatchObject({ backgroundColor: '#FFFDF5', fontSize: 14 });
      expect(service.error()).toBe('Could not save the list settings.');
    });

    it('saves the drop position together with the z-index in one request', () => {
      logIn();
      backend.expectOne(url).flush([
        { id: 1, name: 'A', x: 0, y: 0, zIndex: 1, todos: [] },
        { id: 2, name: 'B', x: 400, y: 0, zIndex: 2, todos: [] },
      ]);

      service.bringToFront(1);
      service.saveListPlacement(1, { x: 250, y: 90 });

      const patch = backend.expectOne({ method: 'PATCH', url: `${url}/1` });
      expect(patch.request.body).toEqual({ x: 250, y: 90, zIndex: 3 });
      patch.flush({ id: 1, name: 'A', x: 250, y: 90, zIndex: 3, todos: [] });
    });

    it('moves the list back when saving the position fails', () => {
      logIn();
      backend.expectOne(url).flush([{ id: 1, name: 'A', x: 10, y: 20, zIndex: 1, todos: [] }]);

      service.saveListPlacement(1, { x: 250, y: 90 });
      backend.expectOne(`${url}/1`).flush('', { status: 500, statusText: 'Server Error' });

      expect(service.todoLists()[0]).toMatchObject({ x: 10, y: 20 });
      expect(service.error()).toBe('Could not save the list settings.');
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
