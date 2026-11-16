import { printful } from "./printful-client";
import { splitCartItems, toPrintfulItems } from "./cart-items";

import type { SnipcartWebhookContent, PrintfulShippingItem } from "../types";

const createOrder = async ({
  invoiceNumber,
  email,
  shippingAddress,
  items,
  shippingRateUserDefinedId,
}: SnipcartWebhookContent) => {
  const recipient = {
    ...(shippingAddress.name && { name: shippingAddress.name }),
    ...(shippingAddress.address1 && { address1: shippingAddress.address1 }),
    ...(shippingAddress.address2 && { address2: shippingAddress.address2 }),
    ...(shippingAddress.city && { city: shippingAddress.city }),
    ...(shippingAddress.country && { country_code: shippingAddress.country }),
    ...(shippingAddress.province && {
      state_code: shippingAddress.province,
    }),
    ...(shippingAddress.postalCode && { zip: shippingAddress.postalCode }),
    ...(shippingAddress.phone && { phone: shippingAddress.phone }),
    email,
  };

  // Only Printful items go to Printful. Self-shipped merch is packed by the
  // band (Snipcart emails the order), and digital services ship nothing.
  const printfulItems: PrintfulShippingItem[] = toPrintfulItems(
    splitCartItems(items as any[]).printful
  );

  if (printfulItems.length === 0) return null;

  const { result } = await printful.post("orders", {
    external_id: invoiceNumber,
    recipient,
    items: printfulItems,
    shipping: shippingRateUserDefinedId,
  });

  return result;
};

export default createOrder;
