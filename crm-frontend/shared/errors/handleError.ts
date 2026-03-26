import { ApiError } from "./apiError";

export function handleError(error: unknown) {
  if (error instanceof ApiError) {
    // Handle specific API errors (e.g., token expired, validation errors)
    console.error(`[API Error] ${error.statusCode}: ${error.message}`, error.data);
    
    if (error.statusCode === 401) {
      // Potentially trigger logout or refresh token
    }
    
    return error.message;
  }

  if (error instanceof Error) {
    console.error("[Unexpected Error]", error.message);
    return error.message;
  }

  console.error("[Unknown Error]", error);
  return "An unexpected error occurred.";
}
