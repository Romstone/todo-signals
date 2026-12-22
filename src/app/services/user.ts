import { HttpClient } from '@angular/common/http';
import { effect, inject, Service, signal, untracked } from '@angular/core';
import { environment } from '../../environments/environment';
import { AuthService } from './auth';

@Service()
export class UserService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  private readonly currentUserNameSignal = signal<string | null>(null);
  readonly currentUserName = this.currentUserNameSignal.asReadonly();

  constructor() {
    effect(() => {
      const isLoggedIn = this.authService.isLoggedIn();
      untracked(() => (isLoggedIn ? this.loadCurrentUser() : this.currentUserNameSignal.set(null)));
    });
  }

  private loadCurrentUser(): void {
    this.http.get(`${environment.backEndUrl}/User`, { responseType: 'text' }).subscribe({
      next: (userName) => this.currentUserNameSignal.set(userName),
      error: () => this.currentUserNameSignal.set(null),
    });
  }
}
