import { redirect } from "next/navigation";
import { ServiceDetailClient } from "@/components/service-detail-client";
import { requireUser } from "@/lib/server-auth";
export default async function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) { await requireUser(); const {id}=await params; return <ServiceDetailClient id={id}/>; }
