"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";

type Item = { _id: string; fullName: string; profileType: string; city: string; country: string; education: string; occupation: string; aboutMe: string; visibility: string; status: string };

export function AdminBiodataReview() {
  const [rows, setRows] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  async function load() {
    try {
      const result = await apiRequest<{ data: Item[] }>("/admin/biodata?status=pending");
      setRows(result.data || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load biodata review queue.");
    } finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  async function review(id: string, status: "approved" | "rejected") {
    try {
      await apiRequest(`/admin/biodata/${id}/review`, { method: "PATCH", body: JSON.stringify({ status }) });
      toast.success(status === "approved" ? "Biodata approved." : "Biodata rejected.");
      setRows((items) => items.filter((item) => item._id !== id));
    } catch (error) { toast.error(error instanceof Error ? error.message : "Review failed."); }
  }
  if (loading) return <p className="text-sm text-[#827472]">Loading biodata submissions…</p>;
  if (!rows.length) return <div className="rounded-2xl border border-dashed border-[#d9cdc4] p-10 text-center text-sm text-[#827472]">No biodata submissions are waiting for review.</div>;
  return <div className="grid gap-4">{rows.map((item) => <article key={item._id} className="rounded-2xl border border-[#eee6df] bg-white p-5">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><span className="rounded-full bg-[#f5ece8] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#874d5c]">{item.profileType}</span><h2 className="font-editorial mt-3 text-2xl text-[#49353a]">{item.fullName}</h2><p className="mt-1 text-xs text-[#827472]">{item.city}, {item.country} · {item.education} · {item.occupation}</p></div><span className="rounded-full bg-amber-50 px-3 py-1 text-xs text-amber-800">Pending review</span></div>
    <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[#746866]">{item.aboutMe}</p>
    <div className="mt-5 flex flex-wrap gap-2"><Button size="sm" onClick={() => void review(item._id, "approved")}>Approve & publish</Button><Button size="sm" variant="outline" onClick={() => void review(item._id, "rejected")}>Reject</Button></div>
  </article>)}</div>;
}
