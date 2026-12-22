import { inject, Service } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { LoginDetails, SignInDetails } from '../models/user.models';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Service()
export class Auth {
  http = inject(HttpClient);

  signIn(user: SignInDetails): Observable<string> {
    return this.http.post(`${environment.backEndUrl}/Auth`, user, { responseType: 'text' })
      .pipe(
        tap(token => localStorage.setItem('token', token))
      );
  }

  login(user: LoginDetails): Observable<string> {
    return this.http.post(`${environment.backEndUrl}/Auth/login`, user, { responseType: 'text' })
      .pipe(
        tap(token => localStorage.setItem('token', token))
      );
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  logout(): void {
    localStorage.removeItem('token');
  }
}
