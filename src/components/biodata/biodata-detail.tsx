"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, UserRound } from "lucide-react";
import { publicRequest } from "@/lib/api";

type Profile = {
  id: string; profileType: "bride" | "groom"; fullName: string; age: number; heightCm?: number;
  maritalStatus: string; religion?: string; education: string; occupation: string; city: string; country: string;
  motherTongue?: string; languages: string[]; aboutMe: string; familyBackground?: string; partnerPreferences?: string; photoUrl?: string;
};

export function BiodataDetail({ id }: { id: string }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    publicRequest<{ data: Profile }>(`/biodata/public/${encodeURIComponent(id)}`)
      .then((result) => { if (active) setProfile(result.data); })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : "This profile is unavailable."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <div className="mx-auto max-w-4xl p-12 text-sm text-[#827472]">Loading biodata…</div>;
  if (error || !profile) return <div className="mx-auto max-w-4xl p-12"><p className="text-sm text-red-700">{error || "Profile not found."}</p><Link href="/biodata" className="mt-5 inline-block text-sm font-semibold text-[#74384b]">← Back to directory</Link></div>;

  const rows = [
    ["Profile type", profile.profileType], ["Age", `${profile.age} years`],
    ["Height", profile.heightCm ? `${profile.heightCm} cm` : "Not specified"],
    ["Marital status", profile.maritalStatus.replaceAll("-", " ")], ["Religion", profile.religion || "Not specified"],
    ["Education", profile.education], ["Occupation", profile.occupation],
    ["Mother tongue", profile.motherTongue || "Not specified"], ["Languages", profile.languages.join(", ") || "Not specified"],
  ];

  return <div className="mx-auto max-w-4xl">
    <Link href="/biodata" className="text-xs font-semibold text-[#74384b]">← Back to Bride & Groom directory</Link>
    <div className="mt-5 overflow-hidden rounded-3xl border border-[#eee6df] bg-white">
      <div className="grid gap-6 bg-[#f2ebe5] p-6 md:grid-cols-[180px_1fr] md:p-9">
        <div className="grid h-44 w-44 place-items-center overflow-hidden rounded-3xl bg-white text-[#9a6870]">{profile.photoUrl ? <img src={profile.photoUrl} alt="" className="h-full w-full object-cover"/> : <UserRound size={48}/>}</div>
        <div className="self-center"><span className="rounded-full bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#874d5c]">{profile.profileType} biodata</span><h1 className="font-editorial mt-3 text-4xl text-[#3b2b30]">{profile.fullName}</h1><p className="mt-3 flex items-center gap-2 text-sm text-[#827472]"><MapPin size={15}/>{profile.city}, {profile.country}</p><p className="mt-2 text-sm text-[#827472]">{profile.age} years old · {profile.occupation}</p></div>
      </div>
      <div className="grid gap-8 p-6 md:grid-cols-2 md:p-9">
        <section><h2 className="font-editorial text-2xl text-[#49353a]">Personal details</h2><dl className="mt-4 grid gap-3">{rows.map(([label, value]) => <div key={label} className="flex justify-between gap-4 border-b border-[#f0eae5] pb-3 text-sm"><dt className="text-[#8b7d79]">{label}</dt><dd className="text-right font-medium capitalize text-[#49383b]">{value}</dd></div>)}</dl></section>
        <section className="grid content-start gap-6"><div><h2 className="font-editorial text-2xl text-[#49353a]">About</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#746866]">{profile.aboutMe}</p></div>{profile.familyBackground && <div><h2 className="font-editorial text-2xl text-[#49353a]">Family background</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#746866]">{profile.familyBackground}</p></div>}{profile.partnerPreferences && <div><h2 className="font-editorial text-2xl text-[#49353a]">Partner preferences</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#746866]">{profile.partnerPreferences}</p></div>}<p className="rounded-xl bg-[#f7f2ee] p-4 text-xs leading-6 text-[#827472]">Contact details are private. WedPlan does not display email addresses or phone numbers in public biodata profiles.</p></section>
      </div>
    </div>
  </div>;
}
