export type UserRole = "admin" | "manager" | "advisor" | "viewer";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarInitials?: string;
}

export interface AuthLoginPayload {
  email: string;
  password: string;
}

export interface AuthApiResponse {
  valid: boolean;
  token: string;
  refreshToken?: string;
  user: AuthUser;
  permissions: string[];
}
