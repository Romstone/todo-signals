import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Auth } from './auth';

@Service()
export class User {
  currentUserName = signal<string | null>(null);

  http = inject(HttpClient);
  authService = inject(Auth);

  getCurrentUser(): void {
    const token = this.authService.getToken();
    if (!token) this.currentUserName.set(null);

    this.http.get(`${environment.backEndUrl}/User`, { headers: { Authorization: `Bearer ${token}` }, responseType: 'text' })
      .pipe(
        tap(userName => this.currentUserName.set(userName))
      )
      .subscribe();
  }
}
