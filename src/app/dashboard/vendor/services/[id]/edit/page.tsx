import { requireUser } from "@/lib/server-auth";
import { EditServiceForm } from "@/components/dashboard-tables";
export default async function EditVendorService({params}:{params:Promise<{id:string}>}){await requireUser(["vendor"]);const {id}=await params;return <div><h1 className="font-editorial text-4xl text-[#3b2b30]">Edit service</h1><p className="mt-2 mb-7 text-sm text-[#827472]">Update your listing. Changes return to Pending review.</p><EditServiceForm serviceId={id}/></div>;}
