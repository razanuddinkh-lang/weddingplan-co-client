import { redirect } from "next/navigation";
import { requireUser } from "@/lib/server-auth";
export default async function DashboardIndex(){const {user}=await requireUser();redirect(user.role==='admin'?'/dashboard/admin':user.role==='vendor'?'/dashboard/vendor':'/dashboard/customer');}
