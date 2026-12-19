"use client";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <div className="mx-auto grid min-h-[55vh] max-w-2xl place-items-center px-6 text-center"><div><h1 className="font-editorial text-4xl">Something didn’t go to plan.</h1><p className="mt-3 text-sm text-[#776a68]">Please try again. Your information has not been intentionally changed.</p><Button className="mt-6" onClick={reset}>Try again</Button></div></div>;
}
