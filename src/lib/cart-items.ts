import { producerServices } from "../data/producerServices";
import { isSelfShippedId } from "./self-merch";

import type { PrintfulShippingItem } from "../types";

const digitalIds = new Set(producerServices.map((s) => s.id));

interface CartItem {
  id: string;
  quantity: number;
  price?: number;
  totalPrice?: number;
  shippable?: boolean;
  [key: string]: any;
}

const isDigital = (item: CartItem) =>
  item.shippable === false || digitalIds.has(item.id);

/**
 * Splits a Snipcart cart/order into who fulfills each item:
 * - printful: sent to Printful for rates, tax estimates and fulfillment
 * - self: shipped by the band from their own stock
 * - digital: services, nothing to ship
 */
export const splitCartItems = (items: CartItem[] = []) => {
  const printful: CartItem[] = [];
  const self: CartItem[] = [];
  const digital: CartItem[] = [];

  for (const item of items) {
    if (isDigital(item)) digital.push(item);
    else if (isSelfShippedId(item.id)) self.push(item);
    else printful.push(item);
  }

  return { printful, self, digital };
};

export const toPrintfulItems = (items: CartItem[]): PrintfulShippingItem[] =>
  items.map((item) => ({
    external_variant_id: item.id,
    quantity: item.quantity,
  }));

export const itemsSubtotal = (items: CartItem[]) =>
  items.reduce(
    (sum, item) =>
      sum + (item.totalPrice ?? (item.price ?? 0) * (item.quantity ?? 1)),
    0
  );
