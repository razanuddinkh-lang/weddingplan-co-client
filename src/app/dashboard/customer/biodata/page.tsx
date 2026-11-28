import { BiodataEditor } from "@/components/biodata/biodata-editor";
export default function CustomerBiodataPage() {
  return <div><p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#9a6870]">Bride & Groom biodata</p><h1 className="font-editorial mt-2 text-4xl text-[#3b2b30]">Create your biodata profile</h1><p className="mb-7 mt-2 text-sm leading-6 text-[#827472]">Customers can create one Bride or Groom profile and manage what is shared publicly.</p><BiodataEditor /></div>;
}
