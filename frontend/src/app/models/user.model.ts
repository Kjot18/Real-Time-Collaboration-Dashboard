export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'manager' | 'user';
}

export interface AuthResponse {
  token: string;
  user: User;
}

