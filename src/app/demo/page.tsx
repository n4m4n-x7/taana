"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShoppingBag, Sparkles, Layers, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const DEMO_ROLES = [
  {
    key: "buyer" as const,
    title: "Buyer (London Boutique)",
    identity: "Maya Sen · Portobello Loom (Fictional)",
    description:
      "Inspect GBP-indicative catalogue prices, view the 60-kurta distributed order timeline, and submit wholesale briefs.",
    target: "/buyer",
    icon: ShoppingBag,
    switchLocale: false,
  },
  {
    key: "artisan" as const,
    title: "Artisan (Hindi / English)",
    identity: "Rukhsana Bano · Nazaakat Collective (Chowk)",
    description:
      "Open the mobile-friendly Hindi workspace, accept a wholesale proposal, update production stages, and print QR hangtags.",
    target: "/artisan",
    icon: Sparkles,
    switchLocale: true,
  },
  {
    key: "cooperative" as const,
    title: "Cooperative Manager",
    identity: "Farhan Siddiqui · Awadh Cooperative (Demo)",
    description:
      "Run the deterministic capacity allocation engine on the 60-piece London kurta request across four Lucknow workshops.",
    target: "/cooperative/allocation",
    icon: Layers,
    switchLocale: false,
  },
  {
    key: "reviewer" as const,
    title: "Verification Reviewer",
    identity: "Dr. Kavita Tiwari · Review Desk (Demo)",
    description:
      "Examine submitted evidence, upgrade Craft Passport trust status, or test revocation without exposing private maker data.",
    target: "/admin/verifications",
    icon: ShieldCheck,
    switchLocale: false,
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
    <section className="editorial-container py-12 sm:py-16 space-y-12 max-w-5xl">
      <div className="space-y-3 max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-terracotta">
          Hackathon Evaluation · Isolated Demo Sandbox
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl text-ink leading-tight">
          150-second demo tour
        </h1>
        <p className="text-sm sm:text-base text-subdued leading-relaxed">
          Explore four isolated demonstration roles backed by fictional sample data in PostgreSQL. Public demo switching never grants administrative privileges or touches real user data.
        </p>
      </div>

      {error && (
        <p className="text-sm text-terracotta border border-terracotta/30 bg-terracotta/10 rounded-[8px] p-4" role="alert">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {DEMO_ROLES.map((r) => {
          const Icon = r.icon;
          return (
            <div
              key={r.key}
              className="rounded-[10px] border border-border-stone bg-white p-6 sm:p-7 flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] bg-linen text-forest">
                    <Icon className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <span className="text-[11px] font-medium text-subdued bg-ivory border border-border-stone px-2 py-0.5 rounded-[4px]">
                    Sample role
                  </span>
                </div>
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl text-ink">{r.title}</h2>
                  <p className="text-xs font-medium text-forest mt-0.5">{r.identity}</p>
                </div>
                <p className="text-sm text-charcoal/85 leading-relaxed">{r.description}</p>
              </div>
              <Button
                type="button"
                disabled={loadingRole !== null}
                onClick={() => enterRole(r.key, r.switchLocale)}
                className="w-full"
              >
                {loadingRole === r.key ? "Entering workspace…" : `Enter as ${r.title.split(" ")[0]}`}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          );
        })}
      </div>

      {/* Quick Guided 150s Story Sequence */}
      <div className="rounded-[10px] border border-border-stone bg-linen/50 p-6 sm:p-8 space-y-5">
        <h2 className="font-serif text-2xl sm:text-3xl text-ink">Recommended walkthrough sequence</h2>
        <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-sm text-charcoal/90 list-decimal pl-5">
          <li>Open <Link href="/products/gulnaar-hand-embroidered-kurta" className="text-forest underline underline-offset-4">Gulnaar Kurta</Link> as the London boutique.</li>
          <li>Inspect Craft Passport <Link href="/passport/LKO-CHK-2026-0042" className="font-mono text-xs text-forest underline underline-offset-4">LKO-CHK-2026-0042</Link> and verify hash-chain integrity.</li>
          <li>Test <Link href="/verify?code=LKO-CHK-2026-0099" className="text-terracotta underline underline-offset-4">revoked ID</Link> and <Link href="/verify?code=UNKNOWN-000" className="text-terracotta underline underline-offset-4">unknown ID</Link> handling.</li>
          <li>Enter <strong>Cooperative Manager</strong> and run allocation on the 60-kurta request (<span className="font-mono text-xs">WHL-2026-0101</span>).</li>
          <li>Enter <strong>Artisan (Hindi)</strong> to accept the pending proposal &amp; record progress.</li>
          <li>Return to <strong>Buyer</strong> to inspect the updated distributed order timeline.</li>
        </ol>
      </div>
    </section>
  );
}
