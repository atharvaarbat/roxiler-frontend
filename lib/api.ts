import { getToken } from "./auth";

const BASE =
  typeof window !== "undefined"
    ? (process.env.NEXT_PUBLIC_API_URL ?? "/api")
    : (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api");

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message =
      json?.error ?? json?.message ?? `Request failed (${res.status})`;
    throw new Error(message);
  }
  return json as T;
}

const get = <T>(path: string) => request<T>(path);
const post = <T>(path: string, body: unknown) =>
  request<T>(path, { method: "POST", body: JSON.stringify(body) });
const put = <T>(path: string, body: unknown) =>
  request<T>(path, { method: "PUT", body: JSON.stringify(body) });

export type Role = "admin" | "user" | "owner";

export interface User {
  id: number;
  name: string;
  email: string;
  address: string;
  role: Role;
  rating?: number | null;
}

export interface Store {
  id: number;
  name: string;
  email: string;
  address: string;
  overallRating: number;
  ratingCount: number;
  userRating: number | null;
}

export interface AdminStore {
  id: number;
  name: string;
  email: string;
  address: string;
  ownerId: number | null;
}

export interface Rater {
  storeId: number;
  userId: number;
  name: string;
  email: string;
  rating: number;
  ratedAt: string;
}

export interface OwnerStore {
  id: number;
  name: string;
  email: string;
  address: string;
  averageRating: number;
  ratingCount: number;
  raters: Rater[];
}

export const authApi = {
  login: (email: string, password: string) =>
    post<{ token: string; user: User }>("/auth/login", { email, password }),
  register: (data: {
    name: string;
    email: string;
    address: string;
    password: string;
  }) => post<{ token: string; user: User }>("/auth/register", data),
  logout: () => post<{ message: string }>("/auth/logout", {}),
  me: () => get<{ user: User }>("/auth/me"),
  updatePassword: (currentPassword: string, newPassword: string) =>
    put<{ message: string }>("/auth/password", {
      currentPassword,
      newPassword,
    }),
};

export type UserListQuery = {
  name?: string;
  email?: string;
  address?: string;
  role?: string;
  sortBy?: string;
  order?: "asc" | "desc";
};

export const adminApi = {
  dashboard: () =>
    get<{ totalUsers: number; totalStores: number; totalRatings: number }>(
      "/admin/dashboard"
    ),
  listUsers: (q: UserListQuery = {}) => {
    const params = new URLSearchParams(
      Object.entries(q).filter(([, v]) => v !== undefined && v !== "") as [
        string,
        string,
      ][]
    ).toString();
    return get<{ users: User[] }>(`/admin/users${params ? `?${params}` : ""}`);
  },
  getUser: (id: number) => get<{ user: User }>(`/admin/users/${id}`),
  createUser: (data: {
    name: string;
    email: string;
    address: string;
    password: string;
    role: Role;
  }) => post<{ user: User }>("/admin/users", data),
  createStore: (data: {
    name: string;
    email: string;
    address: string;
    ownerId?: number;
  }) => post<{ store: AdminStore }>("/admin/stores", data),
};

export type StoreListQuery = {
  name?: string;
  address?: string;
  sortBy?: string;
  order?: "asc" | "desc";
};

export const storeApi = {
  list: (q: StoreListQuery = {}) => {
    const params = new URLSearchParams(
      Object.entries(q).filter(([, v]) => v !== undefined && v !== "") as [
        string,
        string,
      ][]
    ).toString();
    return get<{ stores: Store[] }>(`/stores${params ? `?${params}` : ""}`);
  },
};

export const ratingApi = {
  submit: (storeId: number, rating: number) =>
    post<{ rating: { id: number; storeId: number; rating: number } }>(
      "/ratings",
      { storeId, rating }
    ),
};

export const ownerApi = {
  dashboard: () => get<{ stores: OwnerStore[] }>("/owner/dashboard"),
};
