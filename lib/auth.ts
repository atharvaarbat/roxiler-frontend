import Cookies from "js-cookie";
import type { User } from "./api";

const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";

export function saveAuth(token: string, user: User) {
  Cookies.set(TOKEN_KEY, token, { expires: 7, sameSite: "strict" });
  Cookies.set(USER_KEY, JSON.stringify(user), { expires: 7, sameSite: "strict" });
}

export function clearAuth() {
  Cookies.remove(TOKEN_KEY);
  Cookies.remove(USER_KEY);
}

export function getToken(): string | undefined {
  return Cookies.get(TOKEN_KEY);
}

export function getStoredUser(): User | null {
  const raw = Cookies.get(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}
