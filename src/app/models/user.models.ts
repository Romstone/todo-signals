export interface User {
  name: string;
}

export interface SignInDetails {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginDetails {
  email: string;
  password: string;
}
