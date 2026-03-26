export type UserRole = "admin" | "manager" | "advisor" | "viewer";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  companyId?: string;
  avatarInitials?: string;
}

export interface AuthLoginPayload {
  email: string;
  password: string;
}

/**
 * Backend BFF Login Response
 * Backend sets tokens via HttpOnly cookies, body only contains masked access_token
 */
export interface AuthBackendLoginResponse {
  data: {
    access_token: string; // "HIDDEN_IN_COOKIE"
  };
}

/**
 * Internal frontend auth state (used by authStore)
 */
export interface AuthApiResponse {
  valid: boolean;
  user: AuthUser;
  permissions: string[];
}
