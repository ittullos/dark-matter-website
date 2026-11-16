import { selfShipping, selfShippedSalesTax } from "./store-config";

/**
 * Flat shipping cost for the self-shipped part of an order.
 * Returns null when the band doesn't ship to that country.
 */
export const selfShippingCost = (
  country: string | undefined,
  selfSubtotal: number
): number | null => {
  const { domesticRate, internationalRate, freeShippingThreshold } =
    selfShipping;
  const isDomestic = !country || country.toUpperCase() === "US";
  const rate = isDomestic ? domesticRate : internationalRate;

  if (rate === null || rate === undefined) return null;
  if (freeShippingThreshold !== null && selfSubtotal >= freeShippingThreshold)
    return 0;
  return rate;
};

/** Sales tax rate for self-shipped items going to this address (0 if none). */
export const selfSalesTaxRate = (
  country: string | undefined,
  province: string | undefined
) => {
  if ((country ?? "US").toUpperCase() !== "US" || !province) return 0;
  return selfShippedSalesTax[province.toUpperCase()] ?? 0;
};

export const roundCents = (n: number) => Math.round(n * 100) / 100;
