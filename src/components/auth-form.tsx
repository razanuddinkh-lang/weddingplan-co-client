"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Mail, LockKeyhole, UserRound, Sparkles, Camera, X, Store as StoreIcon, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { dashboardFor } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = { mode: "sign-in" | "sign-up" };
const MAX_PROFILE_IMAGE_SIZE = 6 * 1024 * 1024;
const ACCEPTED_PROFILE_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function AuthForm({ mode }: Props) {
  const isSignUp = mode === "sign-up";
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"customer" | "vendor">("customer");
  const [businessName, setBusinessName] = useState("");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => () => {
    if (profilePreview.startsWith("blob:")) URL.revokeObjectURL(profilePreview);
  }, [profilePreview]);

  function selectProfileImage(file?: File) {
    if (!file) {
      setProfileImage(null);
      setProfilePreview("");
      return;
    }
    if (!ACCEPTED_PROFILE_IMAGE_TYPES.includes(file.type)) {
      toast.error("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_PROFILE_IMAGE_SIZE) {
      toast.error("Profile images must be 6 MB or smaller.");
      return;
    }
    setProfileImage(file);
    setProfilePreview(URL.createObjectURL(file));
  }

  async function uploadSignupImage(file: File): Promise<string> {
    const form = new FormData();
    form.append("image", file);
    const upload = await apiRequest<{ data: { url: string } }>("/uploads/signup-profile", {
      method: "POST",
      body: form,
      auth: false,
    });
    return upload.data.url;
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSignUp && role === "vendor" && businessName.trim().length < 2) {
      toast.error("Enter your wedding business name before registering as a vendor.");
      return;
    }
    if (isSignUp && (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || password.length < 8)) {
      toast.error("Use at least 8 characters, including one uppercase and one lowercase letter.");
      return;
    }
    setLoading(true);
    try {
      if (isSignUp) {
        // Upload first because the user does not have an authenticated session yet.
        const image = profileImage ? await uploadSignupImage(profileImage) : undefined;
        const result = await authClient.signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
          requestedRole: role,
          ...(role === "vendor" && businessName.trim()
            ? { requestedBusinessName: businessName.trim() }
            : {}),
          ...(image ? { image } : {}),
        });
        if (result.error) throw new Error(result.error.message || "Could not create your account.");
        toast.success(role === "vendor"
          ? "Your vendor account is ready. Welcome to WedPlan!"
          : "Your WedPlan account is ready.");
      } else {
        const result = await authClient.signIn.email({ email: email.trim(), password });
        if (result.error) throw new Error(result.error.message || "Email or password is incorrect.");
        toast.success("Welcome back.");
      }
      const session = await authClient.getSession();
      const current = session.data?.user as { role?: string } | undefined;

      if (!current) {
        throw new Error("Your account was created, but the session could not be loaded. Please sign in.");
      }
      if (isSignUp && current.role !== role) {
        await authClient.signOut();
        throw new Error("Your account was created, but the selected account type was not saved. Please sign in and contact support.");
      }

      router.replace(dashboardFor(current.role));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function google() {
    if (isSignUp && role === "vendor") {
      toast.error("To register as a vendor, use email and password. Google registration currently creates a customer account.");
      return;
    }
    setLoading(true);
    try {
      await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Google sign-in failed.");
      setLoading(false);
    }
  }

  return <div className="grid min-h-[680px] overflow-hidden rounded-[32px] border border-[#eee6df] bg-white shadow-[0_25px_80px_rgba(59,35,39,0.09)] md:grid-cols-[0.95fr_1.05fr]">
    <div className="relative hidden min-h-[680px] overflow-hidden bg-[#4a3039] md:block">
      <img src="https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&q=85" alt="Wedding celebration" className="absolute inset-0 h-full w-full object-cover opacity-55" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#281b20]/95 via-[#281b20]/25 to-transparent" />
      <div className="absolute bottom-12 left-10 right-10 text-white"><Sparkles className="mb-5 text-[#edcfca]" size={22} /><h2 className="font-editorial text-4xl leading-tight">The best days are made of the little things.</h2><p className="mt-4 max-w-sm text-sm leading-7 text-white/75">Find the people, ideas, and details that make your celebration feel unmistakably yours.</p></div>
    </div>
    <div className="flex items-center justify-center px-7 py-12 sm:px-12">
      <div className="w-full max-w-md">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#9a6870]">Welcome to WedPlan</p>
        <h1 className="font-editorial mt-4 text-4xl text-[#3b2b30]">{isSignUp ? "Let’s make a little magic." : "Lovely to see you again."}</h1>
        <p className="mt-3 text-sm leading-6 text-[#827472]">{isSignUp ? "Create your account and start making your plans feel possible." : "Sign in to keep your wedding plans moving."}</p>

        <form onSubmit={submit} className="mt-8 grid gap-4">
          {isSignUp && <>
            <div className="flex items-center gap-4 rounded-2xl border border-[#eee6df] bg-[#fcfaf8] p-4">
              <div className="relative grid h-[76px] w-[76px] shrink-0 place-items-center overflow-hidden rounded-full border border-[#eadbd6] bg-[#f4e9e6] text-[#9a6870]">
                {profilePreview ? <img src={profilePreview} alt="Selected profile preview" className="h-full w-full object-cover" /> : <UserRound size={29} />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#49383b]">Profile photo <span className="font-normal text-[#9a8b88]">(optional)</span></p>
                <p className="mt-1 text-xs leading-5 text-[#978987]">Add a photo so vendors and customers can recognize you.</p>
                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#74384b] hover:text-[#965b6b]">
                  <Camera size={14} /> {profilePreview ? "Change photo" : "Choose photo"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => selectProfileImage(e.target.files?.[0])} />
                </label>
              </div>
              {profilePreview && <button type="button" aria-label="Remove selected profile photo" onClick={() => selectProfileImage()} className="rounded-full p-2 text-[#9a8583] hover:bg-[#f3e9e6] hover:text-[#74384b]"><X size={16} /></button>}
            </div>
            <p className="-mt-2 text-[11px] text-[#a0918b]">JPG, PNG, or WebP · maximum 6 MB</p>
            <label className="grid gap-2 text-xs font-medium text-[#5f5351]">Full name<div className="relative"><UserRound className="absolute left-4 top-3.5 text-[#a18e8c]" size={16} /><Input value={name} onChange={(e) => setName(e.target.value)} className="pl-11" placeholder="Your name" required minLength={2} /></div></label>
          </>}
          <label className="grid gap-2 text-xs font-medium text-[#5f5351]">Email address<div className="relative"><Mail className="absolute left-4 top-3.5 text-[#a18e8c]" size={16} /><Input value={email} onChange={(e) => setEmail(e.target.value)} className="pl-11" type="email" placeholder="you@example.com" required /></div></label>
          <label className="grid gap-2 text-xs font-medium text-[#5f5351]">
            Password
            <div className="relative">
              <LockKeyhole
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a18e8c]"
                size={16}
                aria-hidden="true"
              />
              <Input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-11 pr-12"
                type={showPassword ? "text" : "password"}
                placeholder={isSignUp ? "At least 8 characters" : "Your password"}
                minLength={8}
                required
                autoComplete={isSignUp ? "new-password" : "current-password"}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#a18e8c] transition hover:text-[#74384b] focus:outline-none focus:ring-2 focus:ring-[#965b6b] focus:ring-offset-2"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff size={18} aria-hidden="true" />
                ) : (
                  <Eye size={18} aria-hidden="true" />
                )}
              </button>
            </div>
          </label>
          {isSignUp && <fieldset className="grid gap-2"><legend className="text-xs font-medium text-[#5f5351]">I’m joining as a</legend><div className="grid grid-cols-2 gap-3">{(["customer", "vendor"] as const).map((v) => <button type="button" key={v} onClick={() => setRole(v)} className={`rounded-xl border px-4 py-3 text-sm capitalize transition ${role === v ? "border-[#965b6b] bg-[#f6eded] text-[#74384b]" : "border-[#e7ddd7] text-[#766968] hover:bg-[#faf6f3]"}`}>{v}</button>)}</div></fieldset>}
          {isSignUp && role === "vendor" && <label className="grid gap-2 text-xs font-medium text-[#5f5351]">Business name<div className="relative"><StoreIcon className="absolute left-4 top-3.5 text-[#a18e8c]" size={16} /><Input value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="pl-11" placeholder="Your wedding business" required minLength={2} maxLength={120} /></div></label>}
          <Button type="submit" size="lg" disabled={loading} className="mt-2 w-full">{loading ? <Loader2 className="animate-spin" size={17} /> : isSignUp ? "Create account" : "Sign in"}</Button>
        </form>

        <div className="my-6 flex items-center gap-3"><div className="h-px flex-1 bg-[#eee6df]" /><span className="text-[10px] uppercase tracking-[0.18em] text-[#a39491]">or</span><div className="h-px flex-1 bg-[#eee6df]" /></div>
        {process.env.NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED === "true" && <Button variant="outline" className="w-full" disabled={loading} onClick={google}><span className="font-bold">G</span> Continue with Google</Button>}
        <p className="mt-7 text-center text-xs text-[#887a77]">{isSignUp ? "Already have an account?" : "New to WedPlan?"} <Link href={isSignUp ? "/sign-in" : "/sign-up"} className="font-semibold text-[#74384b]">{isSignUp ? "Sign in" : "Create an account"}</Link></p>
        {isSignUp && <p className="mt-4 text-center text-[10px] leading-5 text-[#a0918b]">Admin access is assigned securely and cannot be selected during public registration.</p>}
      </div>
    </div>
  </div>;
}
