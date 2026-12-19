import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
export const metadata: Metadata = { title: "Create your account" };
export default function SignUpPage() { return <section className="mx-auto max-w-[1180px] px-5 py-12 md:px-8 md:py-20"><AuthForm mode="sign-up"/></section>; }
