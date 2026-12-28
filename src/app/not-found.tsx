import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="editorial-container py-24 text-center space-y-5 max-w-xl">
      <p className="text-xs font-medium uppercase tracking-[0.12em] text-brass">404</p>
      <h1 className="font-serif text-4xl sm:text-5xl text-ink">Page not found</h1>
      <p className="text-sm text-subdued leading-relaxed">
        The craft record, workshop, or page you requested could not be found. It may have been moved or does not exist in this demonstration catalogue.
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <Button asChild>
          <Link href="/marketplace">Explore Collection</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/verify">Verify a Product</Link>
        </Button>
      </div>
    </section>
  );
}
