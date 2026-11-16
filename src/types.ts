import type { NextApiRequest } from "next";

declare global {
  interface Window {
    Snipcart: any;
    netlifyIdentity: any;
  }
  namespace JSX {
    interface IntrinsicElements {
      "address-fields": any;
      "snipcart-label": any;
      "snipcart-input": any;
    }
  }
}

export type SnipcartWebhookEvent =
  | "order.completed"
  | "order.status.changed"
  | "order.paymentStatus.changed"
  | "order.trackingNumber.changed"
  | "order.refund.created"
  | "order.notification.created"
  | "subscription.created"
  | "subscription.cancelled"
  | "subscription.paused"
  | "subscription.resumed"
  | "subscription.invoice.created"
  | "shippingrates.fetch"
  | "taxes.calculate"
  | "customauth:customer_updated";

export interface SnipcartWebhookContent {
  discounts: { [key: string]: any };
  items: { [key: string]: any };
  shippingAddress: {
    fullName: string;
    firstName?: string;
    name: string;
    company?: string;
    address1: string;
    address2?: string;
    fullAddress: string;
    city: string;
    country: string;
    postalCode: string;
    province: string;
    phone?: string;
  };
  shippingRateUserDefinedId?: string;
  [key: string]: any;
}

export type SnipcartShippingRate = {
  /** Shipping method's price. */
  cost: number;
  /** Name or description of the shipping method. */
  description: string;
  /** Estimated time for delivery in days. */
  guaranteedDaysToDelivery?: number;
  /** Internal ID of shipping method, can be useful when using shipping fulfillment solutions. */
  userDefinedId?: string;
};

export type SnipcartTaxItem = {
  name: string;
  amount: number;
  rate: number;
  numberForInvoice?: string;
  includedInPrice?: boolean;
  appliesOnShipping?: boolean;
};

export interface SnipcartRequest extends NextApiRequest {
  headers: {
    "x-snipcart-requesttoken"?: string;
  };
  body: {
    eventName: SnipcartWebhookEvent;
    mode: string;
    createdOn: string;
    content: SnipcartWebhookContent;
  };
}

export interface ISyncProduct {
  id: string;
  external_id: string;
  name: string;
  variants: number;
  synced: number;
}

/** @deprecated Use StoreProduct. Kept for the wishlist context typings. */
export type PrintfulProduct = StoreProduct;

/** Who physically ships an item. */
export type Fulfillment = "printful" | "self";

/** One purchasable option (usually a size). `id` is the Snipcart item id. */
export interface StoreVariant {
  id: string;
  name: string;
  price: number;
  currency: string;
  image?: string;
  /** Snipcart's price/stock validation crawler URL for this variant. */
  url: string;
  available: boolean;
}

/** Product shape the merch grid renders, for both Printful and self-shipped items. */
export interface StoreProduct {
  id: string;
  name: string;
  description?: string;
  badge?: string;
  maxPerOrder?: number;
  fulfillment: Fulfillment;
  variants: StoreVariant[];
}

/** Entry in content/merch.json. */
export interface SelfMerchItem {
  slug: string;
  name: string;
  description?: string;
  badge?: string;
  price: number;
  maxPerOrder?: number;
  images: string[];
  published: boolean;
  variants: {
    sku: string;
    name: string;
    available: boolean;
    /** Overrides the product price for this variant (e.g. 2XL). */
    price?: number;
    /** Overrides the first product image for this variant (e.g. a color). */
    image?: string;
  }[];
}

export type PrintfulShippingItem = {
  external_variant_id: string;
  quantity: number;
};

export type SocialIconKey = "instagram" | "facebook" | "spotify" | "soundcloud";

export interface LinkEntry {
  title: string;
  subtitle?: string;
  url: string;
  image?: string;
  section: "release" | "social";
  icon?: SocialIconKey;
  published: boolean;
}

export interface EventEntry {
  title: string;
  subtitle?: string;
  url: string;
  image?: string;
  published: boolean;
}

export interface SocialLink {
  platform: SocialIconKey;
  url: string;
}

export interface SiteSettings {
  profileImage: string;
  logo: string;
  tagline: string;
  socialLinks: SocialLink[];
}
