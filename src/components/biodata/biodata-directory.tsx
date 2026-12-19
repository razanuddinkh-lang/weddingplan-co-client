"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Search, UserRound } from "lucide-react";
import { publicRequest } from "@/lib/api";
import { Input } from "@/components/ui/input";

type PublicBiodata = {
  id: string;
  profileType: "bride" | "groom";
  fullName: string;
  age: number;
  heightCm?: number;
  maritalStatus: string;
  education: string;
  occupation: string;
  city: string;
  country: string;
  photoUrl?: string;
  aboutMe: string;
};

export function BiodataDirectory() {
  const [rows, setRows] = useState<PublicBiodata[]>([]);
  const [type, setType] = useState("all");
  const [city, setCity] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const query = new URLSearchParams();
    if (type !== "all") query.set("profileType", type);
    if (city.trim()) query.set("city", city.trim());
    if (search.trim()) query.set("search", search.trim());
    publicRequest<{ data: PublicBiodata[] }>(`/biodata/public?${query.toString()}`)
      .then((result) => { if (active) setRows(result.data || []); })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : "Unable to load biodata profiles."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [type, city, search]);

  return (
    <div>
      <div className="rounded-3xl bg-[#f0e9e2] p-6 md:p-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#9a6870]">Bride & Groom biodata</p>
        <h1 className="font-editorial mt-3 text-4xl text-[#3b2b30] md:text-5xl">Meet someone who shares your values.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-[#827472]">Browse adult profiles that their owners have chosen to publish and the WedPlan team has approved. Contact details remain private.</p>
      </div>
      <div className="mt-7 grid gap-3 rounded-2xl border border-[#eee6df] bg-white p-4 md:grid-cols-[180px_1fr_1fr]">
        <select className="rounded-xl border border-[#e4d9d2] bg-white px-3 py-3 text-sm" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">Bride & Groom</option><option value="bride">Bride profiles</option><option value="groom">Groom profiles</option>
        </select>
        <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Filter by city" />
        <div className="relative"><Search className="absolute left-3 top-3.5 text-[#9a8b88]" size={16}/><Input value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" placeholder="Search name, education or occupation" /></div>
      </div>
      {loading ? <p className="mt-8 text-sm text-[#827472]">Loading approved profiles…</p> : error ? <p className="mt-8 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p> : rows.length ? (
        <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((profile) => (
            <article key={profile.id} className="overflow-hidden rounded-3xl border border-[#eee6df] bg-white shadow-sm">
              <div className="flex items-center gap-4 p-5">
                <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[#f4e9e6] text-[#9a6870]">{profile.photoUrl ? <img src={profile.photoUrl} alt="" className="h-full w-full object-cover"/> : <UserRound size={28}/>}</div>
                <div className="min-w-0"><span className="rounded-full bg-[#f5ece8] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#874d5c]">{profile.profileType}</span><h2 className="font-editorial mt-2 truncate text-2xl text-[#49353a]">{profile.fullName}</h2><p className="mt-1 text-xs text-[#827472]">{profile.age} years · {profile.maritalStatus.replaceAll("-", " ")}</p></div>
              </div>
              <div className="px-5 pb-5"><p className="flex items-center gap-1 text-xs text-[#827472]"><MapPin size={13}/>{profile.city}, {profile.country}</p><p className="mt-3 text-xs text-[#6f6260]">{profile.education} · {profile.occupation}</p><p className="mt-3 line-clamp-3 text-sm leading-6 text-[#827472]">{profile.aboutMe}</p><Link href={`/biodata/${profile.id}`} className="mt-5 inline-flex rounded-full bg-[#74384b] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5d2d3d]">View profile</Link></div>
            </article>
          ))}
        </div>
      ) : <div className="mt-8 rounded-3xl border border-dashed border-[#d9cdc4] p-12 text-center"><p className="font-editorial text-2xl text-[#49353a]">No public profiles yet</p><p className="mt-2 text-sm text-[#827472]">Approved Bride and Groom biodata will appear here.</p></div>}
    </div>
  );
}
