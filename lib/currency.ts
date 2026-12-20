export const DEFAULT_USD_TO_KGS = 87.5;
export const USD_TO_KGS = DEFAULT_USD_TO_KGS;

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

export function formatKgs(
  usd: number,
  _lang: Lang = "ru",
  rate: number = DEFAULT_USD_TO_KGS
): string {
  const safeRate = Number.isFinite(rate) && rate > 0 ? rate : DEFAULT_USD_TO_KGS;
  const kgs = Math.round((usd * safeRate) / 500) * 500;
  return `${formatNumberSpaces(kgs)} сом`;
}

export function getPricePair(
  usd: number,
  currency: Currency,
  lang: Lang = "ru",
  rate: number = DEFAULT_USD_TO_KGS
) {
  const usdStr = formatUsd(usd);
  const kgsStr = formatKgs(usd, lang, rate);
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
