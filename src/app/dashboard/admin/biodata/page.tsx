import { AdminBiodataReview } from "@/components/biodata/admin-biodata-review";
export default function AdminBiodataPage() {
  return <div><p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#9a6870]">Admin moderation</p><h1 className="font-editorial mt-2 text-4xl text-[#3b2b30]">Bride & Groom biodata</h1><p className="mb-7 mt-2 text-sm leading-6 text-[#827472]">Review profiles before they appear in the public directory.</p><AdminBiodataReview /></div>;
}
