import { Component, inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';
import { tap } from 'rxjs';

@Component({
  imports: [RouterLink, ReactiveFormsModule],
  selector: 'app-sign-in-page',
  styleUrl: './sign-in-page.scss',
  templateUrl: './sign-in-page.html',
})
export class SignInPage implements OnInit {
  signinForm!: FormGroup;
  name!: AbstractControl;
  email!: AbstractControl;
  password!: AbstractControl;
  confirmPassword!: AbstractControl;

  authService = inject(Auth);
  router = inject(Router);

  ngOnInit(): void {
    this.signinForm = new FormGroup(
      {
        name: new FormControl('', [Validators.required, Validators.minLength(3)]),
        email: new FormControl('', [Validators.required, Validators.email]),
        password: new FormControl('', [Validators.required, this.passwordValidator]),
        confirmPassword: new FormControl('', [Validators.required]),
      },
      {
        validators: this.passwordMatchValidator,
      },
    );

    this.name = this.signinForm.get('name')!;
    this.email = this.signinForm.get('email')!;
    this.password = this.signinForm.get('password')!;
    this.confirmPassword = this.signinForm.get('confirmPassword')!;
  }

  invalidNameMessage(): string {
    const errors = this.name.errors;
    if (errors?.['required']) {
      return 'Please, enter your name!';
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

  invalidPasswordMessage() {
    const errors = this.password.errors;
    if (errors?.['required']) {
      return 'You must enter password!';
    }
    if (errors?.['passwordInvalid']) {
      return 'Password must have at least 8 symbols, include one digit and cannot have white spaces!';
    }

    return '';
  }

  invalidConfirmPasswordMessage() {
    if (this.confirmPassword.errors?.['required']) {
      return 'You have to repeat your password!';
    }
    if (this.signinForm.errors?.['passwordMismatch']) {
      return 'Passwords are not the same!';
    }

    return '';
  }

  passwordValidator(control: AbstractControl): ValidationErrors | null {
    const isIncludesWhiteSpace = control.value.includes(' ');
    const isIncludesDigit = /\d/.exec(control.value);
    const isLongEnough = control.value.length >= 8;
    const invalid = isIncludesWhiteSpace || !isIncludesDigit || !isLongEnough;
    return invalid ? { passwordInvalid: control.value } : null;
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  onSubmit(): void {
    this.authService.signIn(this.signinForm.value).subscribe(() => this.router.navigate(['/']));
  }
}
