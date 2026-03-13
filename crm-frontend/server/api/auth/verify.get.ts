export default defineEventHandler(async (event) => {
  const authHeader = getHeader(event, 'Authorization');
  
  if (authHeader && authHeader.startsWith('Bearer mock-jwt-token')) {
    return {
      valid: true,
      user: {
        id: "u1",
        name: "Admin User",
        email: "admin@example.com",
        role: "admin",
        avatarInitials: "AU"
      },
      permissions: ["*"]
    };
  }
  
  return {
    valid: false
  };
});
