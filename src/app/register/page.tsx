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
    <section className="editorial-container py-14 sm:py-20">
      <div className="max-w-md mx-auto rounded-[10px] border border-border-stone bg-white p-7 sm:p-9 space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-serif text-4xl text-ink">Create account</h1>
          <p className="text-sm text-subdued">
            Join as a domestic or international buyer, or register an artisan workspace.
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {(["BUYER", "ARTISAN"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`py-2.5 text-xs font-medium rounded-[6px] border cursor-pointer transition-colors ${
                  role === r
                    ? "bg-forest text-ivory border-forest"
                    : "bg-white text-charcoal border-border-stone hover:border-forest"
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
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="reg-country">Country</Label>
              <Input id="reg-country" required value={country} onChange={(e) => setCountry(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-city">City</Label>
              <Input id="reg-city" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
          </div>

          {error && <p className="text-xs text-terracotta" role="alert">{error}</p>}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Creating account…" : "Create account"}
          </Button>
        </form>

        <p className="text-xs text-subdued border-t border-border-stone pt-4">
          Already registered?{" "}
          <Link href="/login" className="text-forest font-medium underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
