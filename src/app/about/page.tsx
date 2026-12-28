import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  const team = [
    { name: "Vikki Kharwar", role: "Team Leader and Product" },
    { name: "Shivam Shukla", role: "Backend and Architecture" },
    { name: "Shubh Rai", role: "Frontend and User Experience" },
    { name: "Nishant Kumar", role: "Quality Engineering and Deployment" },
  ];

  return (
    <section className="editorial-container py-12 sm:py-16 max-w-4xl space-y-14">
      <div className="space-y-4">
        <p className="text-xs text-subdued">
          Hack Uttar Pradesh 2026 · Problem Statement 02
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl text-ink leading-[1.03]">
          About TAANA
        </h1>
        <p className="text-base sm:text-lg text-charcoal/85 leading-[1.65] max-w-3xl">
          TAANA is a digital commerce, Craft Passport provenance, and capacity-aware wholesale platform designed for Uttar Pradesh&apos;s One District One Product (ODOP) artisan ecosystem—centered on Lucknow Chikankari and demonstrated across seven additional districts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 border-t border-border-stone pt-10">
        <div className="space-y-4">
          <h2 className="font-serif text-3xl text-ink">The problem we address</h2>
          <ul className="divide-y divide-border-stone text-sm text-charcoal/85 leading-relaxed">
            <li className="py-2.5">Difficulty tracing a handmade product back to its workshop and craftsperson.</li>
            <li className="py-2.5">Limited visibility into weekly artisan production capacity.</li>
            <li className="py-2.5">Inability for one small household workshop to fulfil large international wholesale orders alone.</li>
            <li className="py-2.5">Lack of transparent, stage-by-stage production and dispatch tracking.</li>
            <li className="py-2.5">Language and digital literacy barriers for Hindi-speaking makers.</li>
          </ul>
        </div>
        <div className="space-y-4">
          <h2 className="font-serif text-3xl text-ink">Honest system boundaries</h2>
          <ul className="divide-y divide-border-stone text-sm text-charcoal/85 leading-relaxed">
            <li className="py-2.5">No blockchain claim: provenance uses PostgreSQL append-only rows with SHA-256 hash chaining and HMAC-SHA256 verification.</li>
            <li className="py-2.5">A QR lookup never automatically claims authenticity; trust states remain separated.</li>
            <li className="py-2.5">No LLM arithmetic: capacity allocation runs deterministically in TypeScript and reserves slots transactionally.</li>
            <li className="py-2.5">No government endorsement or statutory GI marks are claimed or simulated.</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-ink/25 pt-10 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-3xl sm:text-4xl text-ink">Team QUAD</h2>
          <p className="text-xs text-subdued">Centre for Advanced Studies · AKTU Lucknow</p>
        </div>
        <div className="divide-y divide-border-stone border-t border-b border-border-stone">
          {team.map((member, idx) => (
            <div key={member.name} className="py-4 flex flex-wrap items-baseline justify-between gap-4 text-sm">
              <div className="flex items-baseline gap-4">
                <span className="text-[11px] tabular-nums text-subdued w-5">{String(idx + 1).padStart(2, "0")}</span>
                <span className="font-serif text-[22px] text-ink leading-none">{member.name}</span>
              </div>
              <span className="text-xs text-subdued">{member.role}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button asChild>
            <Link href="/demo">Launch 150-second demo</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/marketplace">Explore Collection</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
