import merchContent from "../../content/merch.json";

import type { SelfMerchItem, StoreProduct } from "../types";

const items = (merchContent.items ?? []) as SelfMerchItem[];

/** Snipcart item ids for self-shipped variants are always prefixed, so they can never collide with Printful ids. */
export const SELF_ID_PREFIX = "dm-";

export const selfVariantId = (slug: string, sku: string) =>
  `${SELF_ID_PREFIX}${slug}--${sku}`;

export const getSelfProducts = (): StoreProduct[] =>
  items
    .filter((item) => item.published)
    .map((item) => ({
      id: `${SELF_ID_PREFIX}${item.slug}`,
      name: item.name,
      // Conditional spreads: Next can't serialize `undefined` in page props.
      ...(item.description && { description: item.description }),
      ...(item.badge && { badge: item.badge }),
      ...(item.maxPerOrder && { maxPerOrder: item.maxPerOrder }),
      fulfillment: "self" as const,
      variants: item.variants.map((variant) => {
        const id = selfVariantId(item.slug, variant.sku);
        return {
          id,
          name: variant.name,
          price: variant.price ?? item.price,
          currency: "USD",
          image: variant.image ?? item.images[0] ?? null,
          url: `/api/merch/${id}`,
          available: variant.available,
        };
      }),
    }));

/** Looks up a published self-shipped variant by its Snipcart item id. */
export const findSelfVariant = (id: string) => {
  for (const product of getSelfProducts()) {
    const variant = product.variants.find((v) => v.id === id);
    if (variant) return { product, variant };
  }
  return null;
};

/** True for any id in the self-shipped namespace, published or not. */
export const isSelfShippedId = (id: string) =>
  typeof id === "string" && id.startsWith(SELF_ID_PREFIX);
