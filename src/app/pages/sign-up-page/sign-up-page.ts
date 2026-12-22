import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  imports: [RouterLink, ReactiveFormsModule],
  selector: 'app-sign-up-page',
  styleUrl: './sign-up-page.scss',
  templateUrl: './sign-up-page.html',
})
export class SignUpPage {
  private authService = inject(AuthService);
  private router = inject(Router);

  signUpForm = new FormGroup(
    {
      name: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(3)],
      }),
      email: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
      }),
      password: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, passwordValidator],
      }),
      confirmPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    {
      validators: passwordMatchValidator,
    },
  );

  name = this.signUpForm.controls.name;
  email = this.signUpForm.controls.email;
  password = this.signUpForm.controls.password;
  confirmPassword = this.signUpForm.controls.confirmPassword;

  isSubmitting = signal(false);
  serverError = signal<string | null>(null);

  invalidNameMessage(): string {
    const errors = this.name.errors;
    if (errors?.['required']) {
      return 'Please, enter your name!';
    }
    if (errors?.['minlength']) {
      return 'Your name must have at least 3 letters!';
    }

    return '';
  }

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
    if (errors?.['passwordInvalid']) {
      return 'Password must have at least 8 symbols, include one digit and cannot have white spaces!';
    }

    return '';
  }

  invalidConfirmPasswordMessage(): string {
    if (this.confirmPassword.errors?.['required']) {
      return 'You have to repeat your password!';
    }
    if (this.signUpForm.errors?.['passwordMismatch']) {
      return 'Passwords are not the same!';
    }

    return '';
  }

  onSubmit(): void {
    if (this.signUpForm.invalid || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    this.serverError.set(null);

    this.authService.signUp(this.signUpForm.getRawValue()).subscribe({
      next: () => this.router.navigate(['/']),
      error: (error: HttpErrorResponse) => {
        this.isSubmitting.set(false);
        this.serverError.set(
          error.status === 0
            ? 'Cannot reach the server. Please try again later.'
            : 'Could not create the account. The email may already be in use.',
        );
      },
    });
  }
}

function passwordValidator(control: AbstractControl): ValidationErrors | null {
  const value: string = control.value ?? '';
  const hasWhiteSpace = /\s/.test(value);
  const hasDigit = /\d/.test(value);
  const isLongEnough = value.length >= 8;
  const invalid = hasWhiteSpace || !hasDigit || !isLongEnough;
  return invalid ? { passwordInvalid: true } : null;
}

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;
  return password === confirmPassword ? null : { passwordMismatch: true };
}
