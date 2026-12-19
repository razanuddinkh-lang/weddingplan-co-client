import { BiodataDetail } from "@/components/biodata/biodata-detail";
export default async function BiodataDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <div className="mx-auto max-w-[1400px] px-5 py-10 md:px-9 md:py-14"><BiodataDetail id={id} /></div>;
}
