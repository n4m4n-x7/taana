"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

const DEMO_ROLES = [
  {
    key: "buyer" as const,
    num: "01",
    title: "Buyer — London Boutique",
    identity: "Maya Sen · Portobello Loom (fictional)",
    description:
      "Browse indicative GBP catalogue prices, inspect the 60-kurta distributed order ledger, and submit wholesale briefs.",
    switchLocale: true,
  },
  {
    key: "artisan" as const,
    num: "02",
    title: "Artisan — Hindi / English",
    identity: "Rukhsana Bano · Nazaakat Collective, Chowk",
    description:
      "Open the mobile-first Hindi workspace, accept wholesale proposals, record production progress, and print QR labels.",
    switchLocale: true,
  },
  {
    key: "cooperative" as const,
    num: "03",
    title: "Cooperative Manager",
    identity: "Farhan Siddiqui · Awadh Cooperative (demo)",
    description:
      "Run the deterministic capacity engine on the 60-piece London kurta brief across four Lucknow workshops.",
    switchLocale: true,
  },
  {
    key: "reviewer" as const,
    num: "04",
    title: "Verification Reviewer",
    identity: "Dr. Kavita Tiwari · Review Desk (demo)",
    description:
      "Review evidence files, update Craft Passport trust states, or test revocation without exposing private maker data.",
    switchLocale: true,
  },
];

export default function DemoPage() {
  const router = useRouter();
  const [loadingRole, setLoadingRole] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function enterRole(demoRole: "buyer" | "artisan" | "cooperative" | "reviewer", switchLocale: boolean) {
    setLoadingRole(demoRole);
    setError(null);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demoRole, switchLocale }),
      });
      const data = (await res.json()) as { redirect?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "Could not start demo session.");
        return;
      }
      router.push(data.redirect || "/");
      router.refresh();
    } finally {
      setLoadingRole(null);
    }
  }

  return (
    <section className="editorial-container py-14 sm:py-20 space-y-16 max-w-5xl">
      <div className="space-y-4 max-w-2xl pb-10 border-b border-ink/20">
        <h1 className="font-serif text-5xl sm:text-6xl text-ink leading-[1.0]">
          150-second walkthrough
        </h1>
        <p className="text-[15px] text-charcoal/80 leading-[1.65]">
          Explore four isolated demonstration roles backed by fictional sample data in PostgreSQL. Public demo switching never grants real administrative access.
        </p>
      </div>

      {error && (
        <p className="text-sm text-terracotta border-l-2 border-terracotta pl-4 py-1" role="alert">
          {error}
        </p>
      )}

      <div className="divide-y divide-border-stone border-b border-border-stone">
        {DEMO_ROLES.map((r) => (
          <div
            key={r.key}
            className="py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-baseline"
          >
            <div className="md:col-span-1 text-[11px] tabular-nums text-subdued">{r.num}</div>
            <div className="md:col-span-8 space-y-2">
              <h2 className="font-serif text-3xl text-ink leading-tight">{r.title}</h2>
              <p className="text-xs text-forest">{r.identity}</p>
              <p className="text-sm text-charcoal/80 leading-relaxed max-w-xl pt-1">{r.description}</p>
            </div>
            <div className="md:col-span-3 md:text-right">
              <Button
                type="button"
                variant="outline"
                disabled={loadingRole !== null}
                onClick={() => enterRole(r.key, r.switchLocale)}
              >
                {loadingRole === r.key ? "Entering…" : `Enter as ${r.title.split(" ")[0]}`}
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-5 max-w-3xl">
        <h2 className="font-serif text-3xl text-ink">Suggested sequence</h2>
        <ol className="divide-y divide-border-stone text-sm text-charcoal/85">
          <li className="py-3 flex gap-4">
            <span className="text-[11px] tabular-nums text-subdued w-5 shrink-0 pt-0.5">01</span>
            <span>Open <Link href="/products/gulnaar-hand-embroidered-kurta" className="text-ink underline underline-offset-4">Gulnaar Kurta</Link> as the London boutique.</span>
          </li>
          <li className="py-3 flex gap-4">
            <span className="text-[11px] tabular-nums text-subdued w-5 shrink-0 pt-0.5">02</span>
            <span>Inspect Craft Passport <Link href="/passport/LKO-CHK-2026-0042" className="font-mono text-xs text-forest underline underline-offset-4">LKO-CHK-2026-0042</Link> and check hash-chain verification.</span>
          </li>
          <li className="py-3 flex gap-4">
            <span className="text-[11px] tabular-nums text-subdued w-5 shrink-0 pt-0.5">03</span>
            <span>Test <Link href="/verify?code=LKO-CHK-2026-0099" className="text-terracotta underline underline-offset-4">revoked ID</Link> and <Link href="/verify?code=UNKNOWN-000" className="text-terracotta underline underline-offset-4">unknown ID</Link> responses.</span>
          </li>
          <li className="py-3 flex gap-4">
            <span className="text-[11px] tabular-nums text-subdued w-5 shrink-0 pt-0.5">04</span>
            <span>Enter Cooperative Manager and run allocation on <span className="font-mono text-xs">WHL-2026-0101</span>.</span>
          </li>
          <li className="py-3 flex gap-4">
            <span className="text-[11px] tabular-nums text-subdued w-5 shrink-0 pt-0.5">05</span>
            <span>Enter Artisan (Hindi) to accept the pending proposal and log production progress.</span>
          </li>
          <li className="py-3 flex gap-4">
            <span className="text-[11px] tabular-nums text-subdued w-5 shrink-0 pt-0.5">06</span>
            <span>Return to Buyer to inspect the updated distributed order timeline.</span>
          </li>
        </ol>
      </div>
    </section>
  );
}
