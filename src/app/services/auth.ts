import { computed, inject, Service, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { LoginDetails, SignUpDetails } from '../models/user.models';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

const TOKEN_KEY = 'token';

@Service()
export class AuthService {
  private http = inject(HttpClient);

  private readonly tokenSignal = signal<string | null>(this.readStoredToken());

  readonly token = this.tokenSignal.asReadonly();
  readonly isLoggedIn = computed(() => this.tokenSignal() !== null);

  signUp(user: SignUpDetails): Observable<string> {
    return this.http
      .post(`${environment.backEndUrl}/Auth`, user, { responseType: 'text' })
      .pipe(tap((token) => this.setToken(token)));
  }

  login(user: LoginDetails): Observable<string> {
    return this.http
      .post(`${environment.backEndUrl}/Auth/login`, user, { responseType: 'text' })
      .pipe(tap((token) => this.setToken(token)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.tokenSignal.set(null);
  }

  private setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
    this.tokenSignal.set(token);
  }

  private readStoredToken(): string | null {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;

    if (isExpired(token)) {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }

    return token;
  }
}

function isExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}
