import type { NextApiRequest, NextApiResponse } from "next";

import { printful } from "../../../lib/printful-client";
import {
  itemsSubtotal,
  splitCartItems,
  toPrintfulItems,
} from "../../../lib/cart-items";
import { roundCents, selfShippingCost } from "../../../lib/self-shipping";
import { selfShipping } from "../../../lib/store-config";
import type { SnipcartShippingRate } from "../../../types";

interface SnipcartRequest extends NextApiRequest {
  body: {
    eventName: string;
    mode: string;
    createdOn: string;
    content: { [key: string]: any };
  };
}

type Data = {
  /** An array of shipping rates. */
  rates: SnipcartShippingRate[];
};

type Error = {
  errors: { key: string; message: string }[];
};

/**
 * Shipping rates for the cart. Printful items get Printful's live rates;
 * self-shipped items add the band's flat rate on top (they ship as a
 * separate package). The userDefinedId stays Printful's rate id so the
 * order webhook can pass it through when creating the Printful order.
 */
export default async function handler(
  req: SnipcartRequest,
  res: NextApiResponse<Data | Error>
) {
  const { eventName, content } = req.body ?? ({} as SnipcartRequest["body"]);

  if (eventName !== "shippingrates.fetch") return res.status(200).end();
  if (!content?.items?.length) return res.status(200).end();

  const {
    items: cartItems,
    shippingAddress1,
    shippingAddress2,
    shippingAddressCity,
    shippingAddressCountry,
    shippingAddressProvince,
    shippingAddressPostalCode,
    shippingAddressPhone,
  } = content;

  const { printful: printfulItems, self: selfItems } =
    splitCartItems(cartItems);

  let selfCost = 0;
  if (selfItems.length > 0) {
    const cost = selfShippingCost(
      shippingAddressCountry,
      itemsSubtotal(selfItems)
    );
    if (cost === null)
      return res.status(200).json({
        errors: [
          {
            key: "self_shipping_unavailable",
            message:
              "Sorry, our limited-run merch currently ships to US addresses only.",
          },
        ],
      });
    selfCost = cost;
  }

  // Only self-shipped (and/or digital) items: just our flat rate.
  if (printfulItems.length === 0) {
    return res.status(200).json({
      rates: [
        {
          cost: selfCost,
          description: selfShipping.description,
          userDefinedId: "SELF",
          ...(selfShipping.maxDeliveryDays && {
            guaranteedDaysToDelivery: selfShipping.maxDeliveryDays,
          }),
        },
      ],
    });
  }

  const recipient = {
    ...(shippingAddress1 && { address1: shippingAddress1 }),
    ...(shippingAddress2 && { address2: shippingAddress2 }),
    ...(shippingAddressCity && { city: shippingAddressCity }),
    ...(shippingAddressCountry && { country_code: shippingAddressCountry }),
    ...(shippingAddressProvince && { state_code: shippingAddressProvince }),
    ...(shippingAddressPostalCode && { zip: shippingAddressPostalCode }),
    ...(shippingAddressPhone && { phone: shippingAddressPhone }),
  };

  try {
    const { result } = await printful.post("shipping/rates", {
      recipient,
      items: toPrintfulItems(printfulItems),
    });

    res.status(200).json({
      rates: result.map((rate) => ({
        cost: roundCents(Number(rate.rate) + selfCost),
        description:
          selfItems.length > 0
            ? `${String(rate.name).trim()} + limited-run items shipped separately`
            : String(rate.name).trim(),
        userDefinedId: rate.id,
        guaranteedDaysToDelivery: rate.maxDeliveryDays,
      })),
    });
  } catch (err) {
    const error = err?.error ?? err;
    console.error("Printful shipping rates failed:", error);
    res.status(200).json({
      errors: [
        {
          key: error?.reason ?? "shipping_rates_failed",
          message: error?.message ?? "Unable to calculate shipping rates.",
        },
      ],
    });
  }
}
