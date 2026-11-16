import type { NextApiRequest, NextApiResponse } from "next";

import { findSelfVariant } from "../../../lib/self-merch";

/**
 * Snipcart's order validation crawler for self-shipped merch.
 *
 * Snipcart fetches this URL at checkout and rejects the order unless it finds
 * an item with a matching id and price. Returning 404 for sold-out or
 * unpublished variants is what blocks purchases of them.
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const id = String(req.query.id ?? "");
  const match = findSelfVariant(id);

  if (!match || !match.variant.available) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(404).json({
      errors: [{ key: "unavailable", message: `${id} is not available` }],
    });
  }

  const { product, variant } = match;

  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    id: variant.id,
    name: product.name,
    price: variant.price,
    description: variant.name,
    image: variant.image ?? "",
    url: variant.url,
    ...(product.maxPerOrder && { maxQuantity: product.maxPerOrder }),
  });
}
