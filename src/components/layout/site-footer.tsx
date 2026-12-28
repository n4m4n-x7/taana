import Link from "next/link";
import { TaanaLogo } from "@/components/brand/taana-logo";
import { getDictionary, getLocale } from "@/i18n/server";

export async function SiteFooter() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);

  return (
    <footer className="no-print border-t border-border-stone bg-ink text-ivory mt-20">
      <div className="editorial-container py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-ivory/15">
          <div className="md:col-span-4 space-y-4">
            <TaanaLogo locale={locale} inverted />
            <p className="text-sm text-ivory/75 max-w-sm leading-relaxed">
              {locale === "hi"
                ? "उत्तर प्रदेश के ओडीओपी शिल्पों के लिए डिजिटल वाणिज्य, क्राफ्ट पासपोर्ट और क्षमता-आधारित थोक मंच।"
                : "Digital commerce, Craft Passports, and capacity-aware wholesale for the One District One Product crafts of Uttar Pradesh."}
            </p>
            <p className="text-xs text-brass-soft">
              Hack Uttar Pradesh 2026 · Problem Statement 02
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.08em] text-ivory/60">
              {locale === "hi" ? "मंच" : "Platform"}
            </h4>
            <ul className="space-y-2 text-sm text-ivory/85">
              <li><Link href="/marketplace" className="hover:text-ivory">{dict.nav.explore}</Link></li>
              <li><Link href="/districts" className="hover:text-ivory">{dict.nav.districts}</Link></li>
              <li><Link href="/wholesale" className="hover:text-ivory">{dict.nav.wholesale}</Link></li>
              <li><Link href="/verify" className="hover:text-ivory">{dict.nav.verify}</Link></li>
              <li><Link href="/passport/LKO-CHK-2026-0042" className="hover:text-ivory">Sample Passport</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.08em] text-ivory/60">
              {locale === "hi" ? "कार्यक्षेत्र" : "Workspaces"}
            </h4>
            <ul className="space-y-2 text-sm text-ivory/85">
              <li><Link href="/demo" className="hover:text-ivory">{dict.nav.demo}</Link></li>
              <li><Link href="/buyer" className="hover:text-ivory">Buyer</Link></li>
              <li><Link href="/artisan" className="hover:text-ivory">Artisan (हिंदी/EN)</Link></li>
              <li><Link href="/cooperative" className="hover:text-ivory">Cooperative</Link></li>
              <li><Link href="/about" className="hover:text-ivory">{dict.nav.about}</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.08em] text-ivory/60">
              Team QUAD · CAS, AKTU Lucknow
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 gap-x-4 text-sm text-ivory/80">
              <li>Vikki Kharwar · Product Lead</li>
              <li>Shivam Shukla · Backend</li>
              <li>Shubh Rai · Frontend & UX</li>
              <li>Nishant Kumar · QA & Deploy</li>
            </ul>
            <p className="text-xs text-ivory/55 pt-2 leading-relaxed">
              Independent hackathon prototype. Not affiliated with any government ministry and does not issue statutory GI certification marks. Sample people, workshops, and transactions are fictional.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-ivory/60">
          <span>© 2026 TAANA · Team QUAD · Centre for Advanced Studies, AKTU Lucknow</span>
          <span>Illustrative editorial imagery documented in repository credits.</span>
        </div>
      </div>
    </footer>
  );
}
