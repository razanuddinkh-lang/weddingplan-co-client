import * as React from "react";
import { cn } from "@/lib/utils";
export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) { return <input className={cn("w-full rounded-xl border border-[#e1d8d1] bg-white px-4 py-3 text-sm text-[#302728] outline-none transition placeholder:text-[#a69b96] focus:border-[#9c6270] focus:ring-4 focus:ring-[#9c6270]/10", className)} {...props} />; }
