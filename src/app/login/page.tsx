"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function LoginFormInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const nextUrl = sp.get("next");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string; user?: { role: string } };
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      const roleHome =
        data.user?.role === "ARTISAN"
          ? "/artisan"
          : data.user?.role === "COOPERATIVE"
            ? "/cooperative"
            : data.user?.role === "REVIEWER" || data.user?.role === "ADMIN"
              ? "/admin"
              : "/buyer";
      const safeNext = nextUrl && nextUrl.startsWith("/") && !nextUrl.startsWith("//") ? nextUrl : roleHome;
      router.push(safeNext);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center max-w-5xl mx-auto">
      <div className="hidden lg:block lg:col-span-6 space-y-3">
        <div className="overflow-hidden bg-linen aspect-[4/5]">
          <img
            src="/images/noor-kurta.jpg"
            alt="Hand-embroidered white Lucknow cotton kurta"
            className="h-full w-full object-cover"
          />
        </div>
        <p className="text-[11px] text-subdued">
          Nazaakat Chikankari Collective · Chowk, Lucknow · Illustrative editorial photograph
        </p>
      </div>

      <div className="lg:col-span-5 lg:col-start-8 space-y-8">
        <div className="space-y-2">
          <p className="text-xs text-subdued">TAANA Workspace Access</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-ink leading-[1.04]">Sign in</h1>
          <p className="text-sm text-subdued leading-relaxed">
            Access buyer orders, your Hindi/English workshop console, or the cooperative allocation desk.
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          <div className="space-y-1.5">
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="login-password">Password</Label>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </div>

          {error && (
            <p className="text-xs text-terracotta border-l-2 border-terracotta pl-3 py-0.5" role="alert">
              {error}
            </p>
          )}

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <div className="border-t border-border-stone pt-5 space-y-2.5 text-xs text-subdued">
          <p>
            Evaluating for Hack Uttar Pradesh 2026?{" "}
            <Link href="/demo" className="text-ink font-medium border-b border-ink pb-0.5 hover:text-forest hover:border-forest">
              Open isolated demo roles
            </Link>
          </p>
          <p>
            New to TAANA?{" "}
            <Link href="/register" className="text-ink font-medium border-b border-border-stone hover:border-ink">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <section className="editorial-container py-12 sm:py-16">
      <React.Suspense fallback={<div className="text-sm text-subdued text-center">Loading…</div>}>
        <LoginFormInner />
      </React.Suspense>
    </section>
  );
}
