"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("TAANA runtime error:", error);
  }, [error]);

  return (
    <section className="editorial-container py-24 text-center space-y-5 max-w-xl">
      <p className="text-xs font-medium uppercase tracking-[0.12em] text-terracotta">Error</p>
      <h1 className="font-serif text-4xl text-ink">We could not load this page</h1>
      <p className="text-sm text-subdued leading-relaxed">
        {error.message || "An unexpected error occurred while reading from the server."}
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <Button onClick={reset}>Try again</Button>
        <Button asChild variant="outline">
          <Link href="/">Return home</Link>
        </Button>
      </div>
    </section>
  );
}
