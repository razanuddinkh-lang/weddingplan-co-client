"use client";
import { useEffect, useState } from "react";
import { Camera, UserRound } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const MAX_PROFILE_IMAGE_SIZE = 6 * 1024 * 1024;
const ACCEPTED_PROFILE_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

type UserProfile = { id: string; name: string; email: string; image?: string | null; role?: string; businessName?: string };

export function ProfileForm() {
  const { data: session } = authClient.useSession();
  const user = session?.user as UserProfile | undefined;
  const [name, setName] = useState(user?.name || "");
  const [businessName, setBusinessName] = useState(user?.businessName || "");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(user?.image || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setBusinessName(user.businessName || "");
      if (!file) setPreview(user.image || "");
    }
  }, [user?.name, user?.businessName, user?.image]);

  useEffect(() => () => {
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
  }, [preview]);

  function chooseImage(nextFile?: File) {
    if (!nextFile) {
      setFile(null);
      setPreview(user?.image || "");
      return;
    }
    if (!ACCEPTED_PROFILE_IMAGE_TYPES.includes(nextFile.type)) {
      toast.error("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (nextFile.size > MAX_PROFILE_IMAGE_SIZE) {
      toast.error("Profile images must be 6 MB or smaller.");
      return;
    }
    setFile(nextFile);
    setPreview(URL.createObjectURL(nextFile));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      let image = user?.image || "";
      if (file) {
        const form = new FormData();
        form.append("image", file);
        const upload = await apiRequest<{ data: { url: string } }>("/uploads", { method: "POST", body: form });
        image = upload.data.url;
      }

      const updated = await authClient.updateUser({ name: name.trim(), image });
      if (updated.error) throw new Error(updated.error.message || "Unable to update your profile.");

      if (user?.role === "vendor") {
        await apiRequest("/me", { method: "PATCH", body: JSON.stringify({ businessName }) });
      }
      setFile(null);
      toast.success("Profile updated successfully.");
      await authClient.getSession();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  }

  const fallback = user?.name?.trim()?.charAt(0)?.toUpperCase() || "W";

  return <Card className="max-w-2xl p-6 md:p-8">
    <form onSubmit={submit} className="grid gap-5">
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#eee6df] bg-[#fcfaf8] p-6 sm:flex-row sm:text-left">
        <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-full border border-[#eadbd6] bg-[#f4e9e6] text-2xl font-semibold text-[#8d5968]">
          {preview ? <img src={preview} alt={`${user?.name || "Your"} profile`} className="h-full w-full object-cover" /> : <span>{fallback || <UserRound size={30} />}</span>}
        </div>
        <div className="text-center sm:text-left">
          <p className="font-medium text-[#49383b]">Your profile photo</p>
          <p className="mt-1 text-xs leading-5 text-[#978987]">This photo appears in your WedPlan account menu and profile.</p>
          <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#e4d5d0] bg-white px-4 py-2 text-xs font-semibold text-[#74384b] transition hover:bg-[#f8f2ef]">
            <Camera size={14} /> {file ? "Choose another photo" : "Upload a photo"}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => chooseImage(event.target.files?.[0])} />
          </label>
          {file && <button type="button" onClick={() => chooseImage()} className="ml-3 text-xs font-medium text-[#9a6870] hover:underline">Undo</button>}
          <p className="mt-2 text-[10px] text-[#a0918b]">JPG, PNG, or WebP · maximum 6 MB</p>
        </div>
      </div>
      <label className="grid gap-2 text-xs font-medium text-[#5f5351]">Full name<Input value={name} onChange={(event) => setName(event.target.value)} minLength={2} required /></label>
      <label className="grid gap-2 text-xs font-medium text-[#5f5351]">Email address<Input value={user?.email || ""} readOnly disabled /></label>
      {user?.role === "vendor" && <label className="grid gap-2 text-xs font-medium text-[#5f5351]">Business name<Input value={businessName} onChange={(event) => setBusinessName(event.target.value)} placeholder="Your wedding business" /></label>}
      <p className="text-xs text-[#978987]">Your role and subscription status are managed securely and cannot be changed here.</p>
      <Button disabled={saving}>{saving ? "Saving profile…" : "Save changes"}</Button>
    </form>
  </Card>;
}
