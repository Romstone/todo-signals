import { Routes } from '@angular/router';
import { HomePage } from './pages/home-page/home-page';
import { SignUpPage } from './pages/sign-up-page/sign-up-page';
import { LoginPage } from './pages/login-page/login-page';
import { guestGuard } from './services/guest.guard';

export const routes: Routes = [
    { path: "", component: HomePage },
    { path: "sign-up", component: SignUpPage, canActivate: [guestGuard] },
    { path: "login", component: LoginPage, canActivate: [guestGuard] },
    { path: "**", redirectTo: "" }
];
