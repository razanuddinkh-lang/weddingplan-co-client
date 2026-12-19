import * as React from "react";
import { cn } from "@/lib/utils";
export function Badge({ className, children }: React.HTMLAttributes<HTMLSpanElement>) { return <span className={cn("inline-flex rounded-full bg-[#f4e9e8] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#874d5c]", className)}>{children}</span>; }
