import Link from "next/link";
import { TaanaLogo } from "@/components/brand/taana-logo";
import { getDictionary, getLocale } from "@/i18n/server";

export async function SiteFooter() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);

  return (
    <footer className="no-print bg-ink text-ivory mt-24">
      <div className="editorial-container py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-ivory/15">
          <div className="md:col-span-5 space-y-5">
            <TaanaLogo locale={locale} inverted />
            <p className="text-sm text-ivory/70 max-w-sm leading-relaxed">
              {locale === "hi"
                ? "उत्तर प्रदेश के ओडीओपी शिल्पों के लिए डिजिटल वाणिज्य, क्राफ्ट पासपोर्ट और क्षमता-आधारित थोक मंच।"
                : "Digital commerce, Craft Passports, and capacity-aware wholesale for the One District One Product crafts of Uttar Pradesh."}
            </p>
            <p className="text-xs text-ivory/50">
              Hack Uttar Pradesh 2026 · Problem Statement 02
            </p>
          </div>

          <div className="md:col-span-2 space-y-3.5">
            <p className="text-xs text-ivory/50">
              {locale === "hi" ? "मंच" : "Platform"}
            </p>
            <ul className="space-y-2.5 text-sm text-ivory/85">
              <li><Link href="/marketplace" className="hover:text-white transition-colors">{dict.nav.explore}</Link></li>
              <li><Link href="/districts" className="hover:text-white transition-colors">{dict.nav.districts}</Link></li>
              <li><Link href="/wholesale" className="hover:text-white transition-colors">{dict.nav.wholesale}</Link></li>
              <li><Link href="/verify" className="hover:text-white transition-colors">{dict.nav.verify}</Link></li>
              <li><Link href="/passport/LKO-CHK-2026-0042" className="hover:text-white transition-colors">Sample Passport</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3.5">
            <p className="text-xs text-ivory/50">
              {locale === "hi" ? "कार्यक्षेत्र" : "Workspaces"}
            </p>
            <ul className="space-y-2.5 text-sm text-ivory/85">
              <li><Link href="/demo" className="hover:text-white transition-colors">{dict.nav.demo}</Link></li>
              <li><Link href="/buyer" className="hover:text-white transition-colors">Buyer</Link></li>
              <li><Link href="/artisan" className="hover:text-white transition-colors">Artisan (हिंदी/EN)</Link></li>
              <li><Link href="/cooperative" className="hover:text-white transition-colors">Cooperative</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">{dict.nav.about}</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3.5">
            <p className="text-xs text-ivory/50">
              Team QUAD · CAS, AKTU Lucknow
            </p>
            <ul className="space-y-1.5 text-sm text-ivory/80">
              <li>Vikki Kharwar — Product Lead</li>
              <li>Shivam Shukla — Backend</li>
              <li>Shubh Rai — Frontend &amp; UX</li>
              <li>Nishant Kumar — QA &amp; Deploy</li>
            </ul>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-ivory/50">
          <p className="max-w-xl leading-relaxed">
            Independent hackathon prototype. Not affiliated with any government ministry and does not issue statutory GI certification marks. Sample people, workshops, and transactions are fictional.
          </p>
          <span className="shrink-0">© 2026 TAANA</span>
        </div>
      </div>
    </footer>
  );
}
