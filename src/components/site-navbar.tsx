
"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Menu, X, Heart } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { dashboardFor } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/services", label: "Find vendors" },
  { href: "/biodata", label: "Bride & Groom" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#why-wedplan", label: "Why WedPlan" },
];

export function SiteNavbar() {
  const { data: session, isPending } = authClient.useSession();

  const [open, setOpen] = useState(false);

  const router = useRouter();
  const pathname = usePathname();

  const user = session?.user as
    | {
        id: string;
        name: string;
        email: string;
        image?: string | null;
        role?: string;
      }
    | undefined;

  async function logout() {
    await authClient.signOut();

    setOpen(false);

    router.push("/");
    router.refresh();
  }

  const avatarUrl =
    user?.image ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      user?.name || "W"
    )}&background=f1e5e4&color=722f45`;

  return (
    <header className="sticky top-0 z-50 border-b border-[#eee7e0] bg-[#fbf9f6]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between px-5 md:px-9">

        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5"
          aria-label="WedPlan home"
        >
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[#722f45] text-white">
            <Heart size={25} fill="currentColor" />
          </span>

          <span className="font-editorial text-[27px] tracking-tight text-[#482c34]">
            WedPlan
            <span className="text-[#a56e72]">.</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex">

          {/* Opsonor External Website */}
          <Link
            href="https://www.opsonor.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold italic text-[#f97316] transition-colors hover:text-[#ea580c]"
          >
            opsonor
          </Link>

          {/* Main Navigation Links */}
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm transition-colors hover:text-[#8d4c60] ${
                pathname === link.href
                  ? "text-[#8d4c60]"
                  : "text-[#5f5351]"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Authentication */}
        <div className="hidden items-center gap-3 md:flex">

          {isPending ? (
            <span className="h-9 w-24 animate-pulse rounded-full bg-[#eee7e0]" />
          ) : user ? (

            /* Logged In User */
            <div className="group relative">

              <button
                type="button"
                className="flex items-center gap-2 rounded-full border border-[#e5dcd5] bg-white px-2 py-1.5 text-sm"
              >
                <img
                  src={avatarUrl}
                  alt="User profile"
                  className="h-8 w-8 rounded-full object-cover"
                />

                <span className="max-w-28 truncate">
                  {user.name}
                </span>

                <ChevronDown size={15} />
              </button>

              {/* User Dropdown */}
              <div className="invisible absolute right-0 top-full mt-2 w-52 rounded-2xl border border-[#eee6df] bg-white p-2 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">

                <p className="truncate px-3 py-2 text-xs text-[#978987]">
                  {user.email}
                </p>

                <Link
                  className="block rounded-xl px-3 py-2 text-sm hover:bg-[#f8f2ef]"
                  href={dashboardFor(user.role)}
                >
                  Dashboard
                </Link>

                <Link
                  className="block rounded-xl px-3 py-2 text-sm hover:bg-[#f8f2ef]"
                  href="/profile"
                >
                  Profile settings
                </Link>

                <button
                  type="button"
                  onClick={logout}
                  className="w-full rounded-xl px-3 py-2 text-left text-sm text-[#8d4c60] hover:bg-[#f8f2ef]"
                >
                  Sign out
                </button>

              </div>
            </div>

          ) : (

            /* Logged Out */
            <>
              <Link
                href="/sign-in"
                className="px-3 py-2 text-sm text-[#5f5351] hover:text-[#8d4c60]"
              >
                Sign in
              </Link>

              <Link href="/sign-up">
                <Button size="sm">
                  Get started
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="rounded-full border border-[#e5dcd5] p-2 md:hidden"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((previous) => !previous)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {open && (
        <div className="border-t border-[#eee7e0] bg-[#fbf9f6] px-5 py-4 md:hidden">

          <nav className="grid gap-3">

            {/* Opsonor Mobile Link */}
            <Link
              href="https://www.opsonor.com"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="py-1 text-sm font-semibold italic text-[#f97316] hover:text-[#ea580c]"
            >
              opsonor
            </Link>

            {/* Main Mobile Links */}
            {links.map((link) => (
              <Link
                onClick={() => setOpen(false)}
                key={link.href}
                href={link.href}
                className={`py-1 text-sm transition-colors hover:text-[#8d4c60] ${
                  pathname === link.href
                    ? "text-[#8d4c60]"
                    : "text-[#5f5351]"
                }`}
              >
                {link.label}
              </Link>
            ))}

            {/* Mobile User Authentication */}
            {isPending ? (
              <div className="h-10 animate-pulse rounded-xl bg-[#eee7e0]" />
            ) : user ? (

              <>
                {/* User Information */}
                <div className="mb-2 flex items-center gap-3 rounded-2xl border border-[#eee6df] bg-white p-3">

                  <img
                    src={avatarUrl}
                    alt="User profile"
                    className="h-11 w-11 rounded-full object-cover"
                  />

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#49383b]">
                      {user.name}
                    </p>

                    <p className="truncate text-xs text-[#978987]">
                      {user.email}
                    </p>
                  </div>
                </div>

                <Link
                  href={dashboardFor(user.role)}
                  onClick={() => setOpen(false)}
                  className="py-1 text-sm"
                >
                  Dashboard
                </Link>

                <Link
                  href="/profile"
                  onClick={() => setOpen(false)}
                  className="py-1 text-sm"
                >
                  Profile settings
                </Link>

                <button
                  type="button"
                  onClick={logout}
                  className="py-1 text-left text-sm text-[#8d4c60]"
                >
                  Sign out
                </button>
              </>

            ) : (

              /* Mobile Login / Register */
              <div className="flex gap-3">

                <Link
                  href="/sign-in"
                  onClick={() => setOpen(false)}
                >
                  <Button variant="outline" size="sm">
                    Sign in
                  </Button>
                </Link>

                <Link
                  href="/sign-up"
                  onClick={() => setOpen(false)}
                >
                  <Button size="sm">
                    Get started
                  </Button>
                </Link>

              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
