import { cookies } from "next/headers";
import { dictionaries, type Dictionary, type Locale } from "./dictionaries";
import { CURRENCY_COOKIE_NAME, LOCALE_COOKIE_NAME } from "@/lib/auth";
import { normalizeCurrency, type DisplayCurrency } from "@/lib/money";

export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE_NAME)?.value;
  return value === "hi" ? "hi" : "en";
}

export async function getDictionary(locale?: Locale): Promise<Dictionary> {
  const resolved = locale ?? (await getLocale());
  return dictionaries[resolved];
}

export async function getCurrencyPreference(): Promise<DisplayCurrency> {
  const store = await cookies();
  return normalizeCurrency(store.get(CURRENCY_COOKIE_NAME)?.value);
}
