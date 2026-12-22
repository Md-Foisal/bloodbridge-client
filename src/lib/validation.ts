// shared by the register form and the auth hook
export function passwordProblem(password: string): string | null {
  if (password.length < 6) return "Password must be at least 6 characters";
  if (!/[A-Z]/.test(password)) return "Password needs at least one uppercase letter";
  if (!/[a-z]/.test(password)) return "Password needs at least one lowercase letter";
  return null;
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
