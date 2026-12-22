import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-login-page',
  styleUrl: './login-page.scss',
  templateUrl: './login-page.html',
})
export class LoginPage {
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] })
  });

  email = this.loginForm.controls.email;
  password = this.loginForm.controls.password;

  isSubmitting = signal(false);
  serverError = signal<string | null>(null);

  invalidEmailMessage(): string {
    const errors = this.email.errors;
    if (errors?.['required']) {
      return 'Please, enter your email!';
    }
    if (errors?.['email']) {
      return 'Your email should be in the right format!';
    }

    return '';
  }

  invalidPasswordMessage(): string {
    const errors = this.password.errors;
    if (errors?.['required']) {
      return 'You must enter password!';
    }

    return '';
  }

  onSubmit(): void {
    if (this.loginForm.invalid || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    this.serverError.set(null);

    this.authService.login(this.loginForm.getRawValue()).subscribe({
      next: () => this.router.navigate(['/']),
      error: (error: HttpErrorResponse) => {
        this.isSubmitting.set(false);
        this.serverError.set(error.status === 0
          ? 'Cannot reach the server. Please try again later.'
          : 'Wrong email or password.');
      }
    });
  }
}
