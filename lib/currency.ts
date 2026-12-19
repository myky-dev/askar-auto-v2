export const USD_TO_KGS = 87.5;

export type Currency = "USD" | "KGS";
export type Lang = "ru" | "kg";

/**
 * Formats integer with thin non-breaking spaces: 23400 -> "23 400"
 */
export function formatNumberSpaces(value: number): string {
  const rounded = Math.round(value);
  return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F");
}

export function formatUsd(usd: number): string {
  return `$${formatNumberSpaces(usd)}`;
}

export function formatKgs(usd: number, lang: Lang = "ru"): string {
  const kgs = Math.round((usd * USD_TO_KGS) / 500) * 500;
  const suffix = lang === "kg" ? "сом" : "сом";
  return `${formatNumberSpaces(kgs)} ${suffix}`;
}

export function getPricePair(usd: number, currency: Currency, lang: Lang = "ru") {
  const usdStr = formatUsd(usd);
  const kgsStr = formatKgs(usd, lang);
  if (currency === "KGS") {
    return {
      primary: kgsStr,
      secondary: `~${usdStr}`,
    };
  }
  return {
    primary: usdStr,
    secondary: `~${kgsStr}`,
  };
}
