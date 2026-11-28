import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";
import { SiteNavbar } from "@/components/site-navbar";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: { default: "WedPlan — Make room for the magic", template: "%s | WedPlan" },
  description: "Discover trusted wedding vendors, request bookings, and bring every detail of your celebration together with WedPlan.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SiteNavbar /><main>{children}</main><SiteFooter /><Toaster position="top-right" richColors /></body></html>;
}
