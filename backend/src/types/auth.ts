export interface AuthenticatedUser {
  userId: number;
  username: string;
  displayName: string;
  roles: string[];
}

export interface LoginResult {
  accessToken: string;
  expiresIn: string;
  user: AuthenticatedUser;
}
