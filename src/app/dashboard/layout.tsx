import { requireUser } from "@/lib/server-auth";
import { DashboardShell } from "@/components/dashboard-shell";
export default async function DashboardLayout({children}:{children:React.ReactNode}){const {user}=await requireUser();return <DashboardShell role={user.role||'customer'} name={user.name}>{children}</DashboardShell>;}
