export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  
  // Simple mock auth logic
  if (body.email && body.password) {
    return {
      valid: true,
      token: "mock-jwt-token-" + Date.now(),
      refreshToken: "mock-refresh-token",
      user: {
        id: "u1",
        name: "Admin User",
        email: body.email,
        role: "admin",
        avatarInitials: "AU"
      },
      permissions: ["*"]
    };
  }
  
  throw createError({
    statusCode: 401,
    statusMessage: "Invalid credentials"
  });
});
