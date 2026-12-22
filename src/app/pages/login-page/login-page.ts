import { Component, inject, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';
import { tap } from 'rxjs';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-login-page',
  styleUrl: './login-page.scss',
  templateUrl: './login-page.html',
})
export class LoginPage implements OnInit {
  loginForm!: FormGroup;
  email!: AbstractControl;
  password!: AbstractControl;

  authService = inject(Auth);
  router = inject(Router);

  ngOnInit(): void {
    this.loginForm = new FormGroup({
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', Validators.required)
    });

    this.email = this.loginForm.get('email')!;
    this.password = this.loginForm.get('password')!;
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

    return '';
  };

  onSubmit(): void {
    this.authService.login(this.loginForm.value)
      .subscribe(() => this.router.navigate(['/']));
  }
}
