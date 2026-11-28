import { requireUser } from "@/lib/server-auth";
export default async function RoleLayout({children}:{children:React.ReactNode}){await requireUser(["vendor"]);return children;}
