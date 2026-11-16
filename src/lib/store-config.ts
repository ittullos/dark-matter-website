/**
 * Store settings for merch the band ships themselves (not Printful).
 *
 * PLACEHOLDER VALUES — confirm before launch.
 */
export const selfShipping = {
  /** Flat rate per order (USD) when shipping to the US. */
  domesticRate: 8,
  /** Flat rate per order (USD) for everywhere else. Set to null to ship US only. */
  internationalRate: 25 as number | null,
  /** Orders whose self-shipped subtotal is at or above this ship free. null = never. */
  freeShippingThreshold: null as number | null,
  /** Shown to customers at checkout. */
  description: "Standard shipping (ships from Dark Matter)",
  /** Estimated max days to delivery, shown at checkout when set. */
  maxDeliveryDays: 7 as number | undefined,
};

/**
 * Sales tax collected on self-shipped items, keyed by US state code of the
 * shipping address, e.g. { TN: 0.0975 }. Only list states where you are
 * required to collect (normally just your home state). Empty = no tax
 * collected on self-shipped items. Printful items are taxed by Printful's
 * own estimate, independently of this.
 */
export const selfShippedSalesTax: Record<string, number> = {};
