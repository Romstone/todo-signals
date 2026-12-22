import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Options } from '../../models/todo.models';
import { TodoList } from '../../components/todo-list/todo-list';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../services/auth';
import { User } from '../../services/user';
import { Router } from '@angular/router';
import { Todo } from '../../services/todo';

@Component({
  imports: [TodoList, CommonModule, FormsModule],
  selector: 'app-home-page',
  styleUrl: './home-page.scss',
  templateUrl: './home-page.html',
})
export class HomePage implements OnInit {
  private authService = inject(Auth);
  private userService = inject(User);
  private todoService = inject(Todo);
  private router = inject(Router);

  currentUserName = this.userService.currentUserName;
  todoLists = this.todoService.todoLists;

  options = Options;
  selectedOption = signal<Options>(Options.All);
  search = signal('');
  isLoggedIn = signal(false);

  todoListsToShow = computed(() => {
    if (this.search().length < 3) return this.todoLists();

    return this.todoLists().filter(list =>
      list.name.toLowerCase().includes(this.search().toLowerCase())
    );
  });

  ngOnInit(): void {
    this.isLoggedIn.set(Boolean(this.authService.getToken()));

    if (this.authService.getToken()) {
      this.userService.getCurrentUser();
    } else {
      this.currentUserName.set(null);
    }

    this.todoService.loadTodos();
  }

  onAuthClick(): void {
    if (!this.authService.getToken()) {
      this.router.navigate(['/login']);
      return;
    }

    this.authService.logout();
    this.currentUserName.set(null);
    this.todoService.clearTodos();
    this.isLoggedIn.set(false);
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
    this.todoService.updateTodo(todoListId, todoId);
  }

  deleteTodoList(todoListId: number): void {
    this.todoService.deleteTodoList(todoListId);
  }
}
