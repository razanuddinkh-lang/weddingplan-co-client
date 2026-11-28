import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "outline" | "ghost"; size?: "sm" | "md" | "lg" };
export function Button({ className, variant = "primary", size = "md", ...props }: ButtonProps) {
  return <button className={cn("inline-flex items-center justify-center gap-2 rounded-full font-medium transition duration-200 disabled:pointer-events-none disabled:opacity-50", variant === "primary" && "bg-[#722f45] text-white hover:bg-[#572337]", variant === "secondary" && "bg-[#e8ede5] text-[#29483d] hover:bg-[#dce5da]", variant === "outline" && "border border-[#d9d1c8] bg-white/70 text-[#392c2d] hover:border-[#9b6c73] hover:bg-[#fbf6f2]", variant === "ghost" && "text-[#5e4a4a] hover:bg-[#f3ece7]", size === "sm" && "px-4 py-2 text-xs", size === "md" && "px-5 py-3 text-sm", size === "lg" && "px-7 py-3.5 text-base", className)} {...props} />;
}
