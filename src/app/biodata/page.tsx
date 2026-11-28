import type { Metadata } from "next";
import { BiodataDirectory } from "@/components/biodata/biodata-directory";
export const metadata: Metadata = { title: "Bride & Groom Biodata", description: "Browse public, approved Bride and Groom biodata profiles." };
export default function BiodataPage() { return <div className="mx-auto max-w-[1400px] px-5 py-10 md:px-9 md:py-14"><BiodataDirectory /></div>; }
