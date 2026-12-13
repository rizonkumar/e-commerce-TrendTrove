export interface User {
  id: string;
  name: string;
  email: string;
}

export interface SessionResponse {
  token: string;
  user: User;
  message: string;
}
