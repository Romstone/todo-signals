import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth';
import { environment } from '../../environments/environment';

/** Builds a fake JWT whose payload has the given expiry (seconds since epoch). */
function fakeToken(exp: number): string {
  return `header.${btoa(JSON.stringify({ exp }))}.signature`;
}

describe('AuthService', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    return {
      service: TestBed.inject(AuthService),
      http: TestBed.inject(HttpTestingController)
    };
  }

  beforeEach(() => localStorage.clear());

  it('starts logged out when there is no token', () => {
    const { service } = setup();
    expect(service.isLoggedIn()).toBe(false);
  });

  it('starts logged in with a valid stored token', () => {
    localStorage.setItem('token', fakeToken(Date.now() / 1000 + 3600));
    const { service } = setup();
    expect(service.isLoggedIn()).toBe(true);
  });

  it('drops an expired stored token', () => {
    localStorage.setItem('token', fakeToken(Date.now() / 1000 - 60));
    const { service } = setup();
    expect(service.isLoggedIn()).toBe(false);
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('stores the token on login and removes it on logout', () => {
    const { service, http } = setup();
    service.login({ email: 'a@b.c', password: 'x' }).subscribe();
    http.expectOne(`${environment.backEndUrl}/Auth/login`).flush('the-token');

    expect(service.token()).toBe('the-token');
    expect(localStorage.getItem('token')).toBe('the-token');

    service.logout();
    expect(service.isLoggedIn()).toBe(false);
    expect(localStorage.getItem('token')).toBeNull();
  });
});
