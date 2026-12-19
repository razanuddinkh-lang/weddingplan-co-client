import { requireUser } from "@/lib/server-auth";
import { ProfileForm } from "@/components/profile-form";
export default async function ProfilePage(){await requireUser();return <section className="mx-auto max-w-[1200px] px-6 py-14 md:px-10 md:py-20"><p className="text-[10px] uppercase tracking-[0.25em] text-[#9a6870]">Your account</p><h1 className="font-editorial mt-3 text-5xl text-[#3b2b30]">Profile settings</h1><p className="mb-8 mt-3 text-sm text-[#827472]">Keep your contact and profile details up to date.</p><ProfileForm/></section>;}
