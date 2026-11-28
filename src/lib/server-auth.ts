import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export type UserRole = "customer" | "vendor" | "admin";

export async function getCurrentSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function requireUser(allowedRoles?: UserRole[]) {
  const session = await getCurrentSession();
  if (!session) redirect("/sign-in");
  const user = session.user as typeof session.user & { role?: UserRole; isBlocked?: boolean };
  if (user.isBlocked) redirect("/sign-in?blocked=1");
  if (allowedRoles && !allowedRoles.includes(user.role || "customer")) redirect("/dashboard");
  return { ...session, user };
}
