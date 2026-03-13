import type { AuthLoginPayload, AuthApiResponse } from "../types";

export const useAuthRepository = () => {
  const { $api } = useNuxtApp();

  const login = async (credentials: AuthLoginPayload): Promise<AuthApiResponse> => {
    const response = await $api.post<AuthApiResponse>("/auth/login", credentials);
    return response;
  };

  const verify = async (token: string): Promise<AuthApiResponse> => {
    const response = await $api.get<AuthApiResponse>("/auth/verify", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response;
  };

  const logout = async (): Promise<void> => {
    // Optional: call logout endpoint if exists
    // await $api.post("/auth/logout");
  };

  return {
    login,
    verify,
    logout,
  };
};

// Export alias for backward compatibility
export const authRepository = useAuthRepository;
