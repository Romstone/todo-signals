import { Routes } from '@angular/router';
import { HomePage } from './pages/home-page/home-page';
import { SignInPage } from './pages/sign-in-page/sign-in-page';
import { LoginPage } from './pages/login-page/login-page';

export const routes: Routes = [
    { path: "", component: HomePage },
    { path: "sign-in", component: SignInPage },
    { path: "login", component: LoginPage }
];
