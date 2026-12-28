import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <section className="editorial-container py-12 sm:py-16 max-w-4xl space-y-12">
      <div className="space-y-4">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-brass">
          Hack Uttar Pradesh 2026 · Problem Statement 02
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl text-ink leading-tight">
          About TAANA
        </h1>
        <p className="text-base sm:text-lg text-charcoal/85 leading-relaxed">
          TAANA is a digital commerce, Craft Passport provenance, and capacity-aware wholesale platform designed for Uttar Pradesh&apos;s One District One Product (ODOP) artisan ecosystem—centered on Lucknow Chikankari and demonstrated across seven additional districts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-border-stone pt-10">
        <div className="space-y-3">
          <h2 className="font-serif text-3xl text-ink">The problem we address</h2>
          <ul className="space-y-2.5 text-sm text-charcoal/85 leading-relaxed list-disc pl-5">
            <li>Difficulty tracing a handmade product back to its workshop and craftsperson.</li>
            <li>Limited visibility into weekly artisan production capacity.</li>
            <li>Inability for one small household workshop to fulfil large international wholesale orders alone.</li>
            <li>Lack of transparent, stage-by-stage production and dispatch tracking.</li>
            <li>Language and digital literacy barriers for Hindi-speaking makers.</li>
          </ul>
        </div>
        <div className="space-y-3">
          <h2 className="font-serif text-3xl text-ink">Honest system boundaries</h2>
          <ul className="space-y-2.5 text-sm text-charcoal/85 leading-relaxed list-disc pl-5">
            <li>No blockchain claim: provenance uses PostgreSQL append-only rows with SHA-256 hash chaining and HMAC-SHA256 verification.</li>
            <li>A QR lookup never automatically claims authenticity; trust states remain separated.</li>
            <li>No LLM arithmetic: capacity allocation runs deterministically in TypeScript and reserves slots transactionally.</li>
            <li>No government endorsement or statutory GI marks are claimed or simulated.</li>
          </ul>
        </div>
      </div>

      <div className="rounded-[10px] border border-border-stone bg-white p-7 sm:p-9 space-y-5">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] text-brass">Centre for Advanced Studies · AKTU Lucknow</p>
          <h2 className="font-serif text-3xl text-ink mt-1">Team QUAD</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-[8px] bg-linen/50 border border-border-stone">
            <p className="font-medium text-ink">Vikki Kharwar</p>
            <p className="text-xs text-subdued mt-0.5">Team Leader and Product</p>
          </div>
          <div className="p-4 rounded-[8px] bg-linen/50 border border-border-stone">
            <p className="font-medium text-ink">Shivam Shukla</p>
            <p className="text-xs text-subdued mt-0.5">Backend and Architecture</p>
          </div>
          <div className="p-4 rounded-[8px] bg-linen/50 border border-border-stone">
            <p className="font-medium text-ink">Shubh Rai</p>
            <p className="text-xs text-subdued mt-0.5">Frontend and User Experience</p>
          </div>
          <div className="p-4 rounded-[8px] bg-linen/50 border border-border-stone">
            <p className="font-medium text-ink">Nishant Kumar</p>
            <p className="text-xs text-subdued mt-0.5">Quality Engineering and Deployment</p>
          </div>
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
