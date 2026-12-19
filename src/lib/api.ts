import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type ApiOptions = RequestInit & { auth?: boolean };

export async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { auth = true, headers, ...rest } = options;
  const requestHeaders = new Headers(headers);
  if (rest.body && !(rest.body instanceof FormData)) requestHeaders.set("Content-Type", "application/json");
  if (auth) {
    const { data, error } = await authClient.token();
    if (error || !data?.token) throw new Error("Please sign in again to continue.");
    requestHeaders.set("Authorization", `Bearer ${data.token}`);
  }
  const response = await fetch(`${API_URL}/api${path}`, { ...rest, headers: requestHeaders, cache: "no-store" });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || "Something went wrong. Please try again.");
  return payload as T;
}

export async function publicRequest<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}/api${path}`, { cache: "no-store" });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || "Unable to load data.");
  return payload as T;
}
