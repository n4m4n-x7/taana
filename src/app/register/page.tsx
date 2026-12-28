"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState<"BUYER" | "ARTISAN">("BUYER");
  const [country, setCountry] = React.useState("India");
  const [city, setCity] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role, country, city }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }
      router.push(role === "ARTISAN" ? "/artisan" : "/buyer");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="editorial-container py-12 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center max-w-5xl mx-auto">
        <div className="hidden lg:block lg:col-span-6 space-y-3">
          <div className="overflow-hidden bg-linen aspect-[4/5]">
            <img
              src="/images/meher-dupatta.jpg"
              alt="Ivory Chikankari cotton dupatta"
              className="h-full w-full object-cover"
            />
          </div>
          <p className="text-[11px] text-subdued">
            Handcrafted across eight Uttar Pradesh ODOP demonstration districts · Illustrative photograph
          </p>
        </div>

        <div className="lg:col-span-5 lg:col-start-8 space-y-7">
          <div className="space-y-2">
            <p className="text-xs text-subdued">New workspace</p>
            <h1 className="font-serif text-4xl sm:text-5xl text-ink leading-[1.04]">Create account</h1>
            <p className="text-sm text-subdued leading-relaxed">
              Join as a domestic or international buyer, or register an artisan workshop.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            <div className="grid grid-cols-2 border-b border-border-stone">
              {(["BUYER", "ARTISAN"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`py-2.5 text-xs font-medium cursor-pointer border-b-2 transition-colors ${
                    role === r
                      ? "text-ink border-ink"
                      : "text-subdued border-transparent hover:text-ink"
                  }`}
                >
                  {r === "BUYER" ? "Buyer / Boutique" : "Artisan / Workshop"}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-name">Full name</Label>
              <Input id="reg-name" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-email">Email</Label>
              <Input id="reg-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-password">Password (8+ characters)</Label>
              <Input id="reg-password" type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="reg-country">Country</Label>
                <Input id="reg-country" required value={country} onChange={(e) => setCountry(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-city">City</Label>
                <Input id="reg-city" value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
            </div>

            {error && (
              <p className="text-xs text-terracotta border-l-2 border-terracotta pl-3 py-0.5" role="alert">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? "Creating account…" : "Create account"}
            </Button>
          </form>

          <p className="text-xs text-subdued border-t border-border-stone pt-4">
            Already registered?{" "}
            <Link href="/login" className="text-ink font-medium border-b border-border-stone hover:border-ink">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
