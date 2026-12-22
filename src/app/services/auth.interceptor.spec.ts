import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth';
import { environment } from '../../environments/environment';

describe('authInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let auth: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'login', children: [] }]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting()
      ]
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);

    auth.login({ email: 'a@b.c', password: 'x' }).subscribe();
    backend.expectOne(`${environment.backEndUrl}/Auth/login`).flush('the-token');
  });

  it('adds the token to backend requests', () => {
    http.get(`${environment.backEndUrl}/TodoList`).subscribe();
    const req = backend.expectOne(`${environment.backEndUrl}/TodoList`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer the-token');
  });

  it('does not send the token to other sites', () => {
    http.get('https://example.com/data').subscribe();
    const req = backend.expectOne('https://example.com/data');
    expect(req.request.headers.has('Authorization')).toBe(false);
  });

  it('logs out when the backend answers 401', () => {
    http.get(`${environment.backEndUrl}/TodoList`).subscribe({ error: () => {} });
    backend.expectOne(`${environment.backEndUrl}/TodoList`).flush('', { status: 401, statusText: 'Unauthorized' });
    expect(auth.isLoggedIn()).toBe(false);
  });
});
