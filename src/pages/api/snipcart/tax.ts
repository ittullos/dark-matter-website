import type { NextApiRequest, NextApiResponse } from "next";

import { printful } from "../../../lib/printful-client";
import {
  itemsSubtotal,
  splitCartItems,
  toPrintfulItems,
} from "../../../lib/cart-items";
import { roundCents, selfSalesTaxRate } from "../../../lib/self-shipping";
import type { SnipcartTaxItem } from "../../../types";

interface SnipcartRequest extends NextApiRequest {
  body: {
    eventName: string;
    mode: string;
    createdOn: string;
    content: { [key: string]: any };
  };
}

type Data = {
  /** An array of tax rates. */
  taxes: SnipcartTaxItem[];
};

type Error = {
  errors: { key: string; message: string }[];
};

/**
 * Taxes for the cart. Printful items use Printful's own estimate (sales tax
 * and VAT). Self-shipped items use the rates in store-config.ts. Digital
 * items are not taxed.
 */
export default async function handler(
  req: SnipcartRequest,
  res: NextApiResponse<Data | Error>
) {
  const { eventName, content } = req.body ?? ({} as SnipcartRequest["body"]);

  if (eventName !== "taxes.calculate") return res.status(200).end();

  if (!content?.items?.length)
    return res.status(200).json({
      errors: [
        {
          key: "no_items",
          message: "No items in cart to calculate taxes.",
        },
      ],
    });

  const {
    items: cartItems,
    shippingAddress,
    shippingRateUserDefinedId,
  } = content;

  const { printful: printfulItems, self: selfItems } =
    splitCartItems(cartItems);

  // Nothing physical: no tax.
  if (printfulItems.length === 0 && selfItems.length === 0)
    return res.status(200).json({ taxes: [] });

  if (!shippingAddress)
    return res.status(200).json({
      errors: [
        {
          key: "no_address",
          message: "No address to calculate taxes.",
        },
      ],
    });

  const { address1, address2, city, country, province, postalCode, phone } =
    shippingAddress;

  let salesTax = 0;
  let vat = 0;

  if (selfItems.length > 0) {
    salesTax += itemsSubtotal(selfItems) * selfSalesTaxRate(country, province);
  }

  if (printfulItems.length > 0) {
    const recipient = {
      ...(address1 && { address1 }),
      ...(address2 && { address2 }),
      ...(city && { city: city }),
      ...(country && { country_code: country }),
      ...(province && { state_code: province }),
      ...(postalCode && { zip: postalCode }),
      ...(phone && { phone }),
    };

    try {
      const { result } = await printful.post("orders/estimate-costs", {
        ...(shippingRateUserDefinedId &&
          shippingRateUserDefinedId !== "SELF" && {
            shipping: shippingRateUserDefinedId,
          }),
        recipient,
        items: toPrintfulItems(printfulItems),
      });

      salesTax += Number(result.costs.tax) || 0;
      vat += Number(result.costs.vat) || 0;
    } catch (err) {
      const error = err?.error ?? err;
      console.error("Printful tax estimate failed:", error);
      return res.status(200).json({
        errors: [
          {
            key: error?.reason ?? "tax_estimate_failed",
            message: error?.message ?? "Unable to calculate taxes.",
          },
        ],
      });
    }
  }

  const taxes: SnipcartTaxItem[] = [];
  if (salesTax > 0)
    taxes.push({ name: "Sales Tax", amount: roundCents(salesTax), rate: 0 });
  if (vat > 0) taxes.push({ name: "VAT", amount: roundCents(vat), rate: 0 });

  res.status(200).json({ taxes });
}
