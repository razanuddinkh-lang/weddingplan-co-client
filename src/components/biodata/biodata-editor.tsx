"use client";

import { useEffect, useState } from "react";
import { Camera, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Biodata = {
  _id: string;
  profileType: "bride" | "groom";
  fullName: string;
  dateOfBirth: string;
  heightCm?: number;
  maritalStatus: "never-married" | "divorced" | "widowed";
  religion?: string;
  education: string;
  occupation: string;
  incomeRange?: string;
  city: string;
  country: string;
  motherTongue?: string;
  languages: string[];
  aboutMe: string;
  familyBackground?: string;
  partnerPreferences?: string;
  contactPhone?: string;
  photoUrl?: string;
  visibility: "private" | "public";
  status: "draft" | "pending" | "approved" | "rejected";
  isPublished: boolean;
};

type Form = Omit<Biodata, "_id" | "status" | "isPublished" | "heightCm" | "languages"> & {
  heightCm: string;
  languages: string;
};

const empty: Form = {
  profileType: "bride",
  fullName: "",
  dateOfBirth: "",
  heightCm: "",
  maritalStatus: "never-married",
  religion: "",
  education: "",
  occupation: "",
  incomeRange: "",
  city: "",
  country: "Bangladesh",
  motherTongue: "",
  languages: "",
  aboutMe: "",
  familyBackground: "",
  partnerPreferences: "",
  contactPhone: "",
  photoUrl: "",
  visibility: "private",
};

const fieldClass = "w-full rounded-xl border border-[#e4d9d2] bg-white px-3 py-3 text-sm text-[#49383b] outline-none focus:border-[#9a6870] focus:ring-2 focus:ring-[#9a6870]/10";

export function BiodataEditor() {
  const [form, setForm] = useState<Form>(empty);
  const [status, setStatus] = useState<Biodata["status"] | "empty">("empty");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest<{ data: Biodata | null }>("/biodata/mine")
      .then(({ data }) => {
        if (!active || !data) return;
        setForm({
          ...empty,
          ...data,
          heightCm: data.heightCm ? String(data.heightCm) : "",
          languages: (data.languages || []).join(", "),
        });
        setStatus(data.status);
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : "Could not load biodata."))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function change<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function uploadPhoto(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file.");
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      toast.error("Choose an image smaller than 6 MB.");
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const result = await apiRequest<{ data: { url: string } }>("/uploads", { method: "POST", body });
      change("photoUrl", result.data.url);
      toast.success("Biodata photo uploaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        heightCm: form.heightCm.trim() ? Number(form.heightCm) : undefined,
        languages: form.languages.split(",").map((item) => item.trim()).filter(Boolean),
      };
      const result = await apiRequest<{ message: string; data: Biodata }>("/biodata/mine", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      setStatus(result.data.status);
      toast.success(result.message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save your biodata.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="rounded-2xl border border-[#eee6df] bg-white p-8 text-sm text-[#827472]">Loading your biodata…</div>;

  return (
    <div className="grid gap-6">
      <div className="rounded-2xl border border-[#e9dfd8] bg-[#f4eee8] p-5 text-sm leading-6 text-[#665957]">
        <div className="flex items-center gap-2 font-semibold text-[#533c43]"><ShieldCheck size={17} /> Your privacy matters</div>
        <p className="mt-2">Biodata is private by default. If you request public listing, an admin must approve it first. Your email and phone number are never shown in the public directory.</p>
        {status !== "empty" && <p className="mt-3 font-medium">Current review status: <span className="capitalize">{status}</span>{status === "approved" && form.visibility === "public" ? " (published)" : ""}</p>}
      </div>

      <form onSubmit={submit} className="grid gap-5 rounded-3xl border border-[#eee6df] bg-white p-5 shadow-sm md:p-8">
        <div className="flex flex-wrap items-center gap-4">
          <div className="grid h-24 w-24 place-items-center overflow-hidden rounded-2xl bg-[#f3e9e6] text-[#9a6870]">
            {form.photoUrl ? <img src={form.photoUrl} alt="Biodata portrait preview" className="h-full w-full object-cover" /> : <Camera size={25} />}
          </div>
          <div>
            <p className="text-sm font-semibold text-[#49383b]">Biodata photo</p>
            <p className="mt-1 text-xs text-[#827472]">Choose a clear portrait. JPG, PNG or WebP, maximum 6 MB.</p>
            <label className="mt-3 inline-flex cursor-pointer items-center rounded-full bg-[#f4e9e6] px-4 py-2 text-xs font-semibold text-[#74384b]">
              {uploading ? <><Loader2 size={14} className="mr-2 animate-spin" /> Uploading…</> : "Upload photo"}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={uploading} onChange={(event) => { void uploadPhoto(event.target.files?.[0]); event.currentTarget.value = ""; }} />
            </label>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-xs font-semibold text-[#665957]">Profile type
            <select className={fieldClass} value={form.profileType} onChange={(e) => change("profileType", e.target.value as Form["profileType"])}>
              <option value="bride">Bride profile</option><option value="groom">Groom profile</option>
            </select>
          </label>
          <label className="grid gap-2 text-xs font-semibold text-[#665957]">Full name
            <Input value={form.fullName} onChange={(e) => change("fullName", e.target.value)} required minLength={2} maxLength={100} placeholder="Your full name" />
          </label>
          <label className="grid gap-2 text-xs font-semibold text-[#665957]">Date of birth (18+)
            <Input type="date" value={form.dateOfBirth} onChange={(e) => change("dateOfBirth", e.target.value)} required />
          </label>
          <label className="grid gap-2 text-xs font-semibold text-[#665957]">Height (cm)
            <Input type="number" min="120" max="230" value={form.heightCm} onChange={(e) => change("heightCm", e.target.value)} placeholder="Optional" />
          </label>
          <label className="grid gap-2 text-xs font-semibold text-[#665957]">Marital status
            <select className={fieldClass} value={form.maritalStatus} onChange={(e) => change("maritalStatus", e.target.value as Form["maritalStatus"])}>
              <option value="never-married">Never married</option><option value="divorced">Divorced</option><option value="widowed">Widowed</option>
            </select>
          </label>
          <label className="grid gap-2 text-xs font-semibold text-[#665957]">Religion (optional)
            <Input value={form.religion || ""} onChange={(e) => change("religion", e.target.value)} maxLength={80} placeholder="Optional" />
          </label>
          <label className="grid gap-2 text-xs font-semibold text-[#665957]">Education
            <Input value={form.education} onChange={(e) => change("education", e.target.value)} required maxLength={140} placeholder="Highest education" />
          </label>
          <label className="grid gap-2 text-xs font-semibold text-[#665957]">Occupation
            <Input value={form.occupation} onChange={(e) => change("occupation", e.target.value)} required maxLength={140} placeholder="Profession or occupation" />
          </label>
          <label className="grid gap-2 text-xs font-semibold text-[#665957]">Income range (optional)
            <Input value={form.incomeRange || ""} onChange={(e) => change("incomeRange", e.target.value)} maxLength={100} placeholder="Optional" />
          </label>
          <label className="grid gap-2 text-xs font-semibold text-[#665957]">City / district
            <Input value={form.city} onChange={(e) => change("city", e.target.value)} required maxLength={100} placeholder="e.g. Kushtia" />
          </label>
          <label className="grid gap-2 text-xs font-semibold text-[#665957]">Country
            <Input value={form.country} onChange={(e) => change("country", e.target.value)} required maxLength={100} />
          </label>
          <label className="grid gap-2 text-xs font-semibold text-[#665957]">Mother tongue
            <Input value={form.motherTongue || ""} onChange={(e) => change("motherTongue", e.target.value)} maxLength={80} placeholder="Optional" />
          </label>
          <label className="grid gap-2 text-xs font-semibold text-[#665957] md:col-span-2">Languages (comma separated)
            <Input value={form.languages} onChange={(e) => change("languages", e.target.value)} placeholder="Bangla, English" />
          </label>
          <label className="grid gap-2 text-xs font-semibold text-[#665957] md:col-span-2">About me
            <textarea className={`${fieldClass} min-h-28`} value={form.aboutMe} onChange={(e) => change("aboutMe", e.target.value)} required minLength={30} maxLength={2500} placeholder="Introduce yourself, your interests, values and aspirations…" />
          </label>
          <label className="grid gap-2 text-xs font-semibold text-[#665957] md:col-span-2">Family background (optional)
            <textarea className={`${fieldClass} min-h-24`} value={form.familyBackground || ""} onChange={(e) => change("familyBackground", e.target.value)} maxLength={1500} placeholder="Share only what you are comfortable making available to approved viewers…" />
          </label>
          <label className="grid gap-2 text-xs font-semibold text-[#665957] md:col-span-2">Partner preferences (optional)
            <textarea className={`${fieldClass} min-h-24`} value={form.partnerPreferences || ""} onChange={(e) => change("partnerPreferences", e.target.value)} maxLength={1500} placeholder="Describe the qualities you hope to find…" />
          </label>
          <label className="grid gap-2 text-xs font-semibold text-[#665957]">Contact phone (private)
            <Input value={form.contactPhone || ""} onChange={(e) => change("contactPhone", e.target.value)} maxLength={40} placeholder="Not shown publicly" />
          </label>
          <label className="grid gap-2 text-xs font-semibold text-[#665957]">Directory visibility
            <select className={fieldClass} value={form.visibility} onChange={(e) => change("visibility", e.target.value as Form["visibility"])}>
              <option value="private">Keep my biodata private</option><option value="public">Request public listing (admin approval)</option>
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eee6df] pt-5">
          <p className="max-w-xl text-xs leading-5 text-[#8b7d79]">You can hide a published profile at any time by changing visibility to Private. Editing a public profile sends it for review again.</p>
          <Button type="submit" disabled={saving || uploading}>{saving ? <><Loader2 size={16} className="mr-2 animate-spin" /> Saving…</> : "Save biodata"}</Button>
        </div>
      </form>
    </div>
  );
}
