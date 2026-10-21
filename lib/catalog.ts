import type { Business, Product } from "./types";

export interface Listing {
  product: Product;
  business: Business;
}

export function listings(businesses: Business[]): Listing[] {
  return businesses.flatMap((business) => business.products.map((product) => ({ product, business })));
}

export function findListing(businesses: Business[], productId: string): Listing | undefined {
  for (const business of businesses) {
    const product = business.products.find((item) => item.id === productId);
    if (product) return { product, business };
  }
  return undefined;
}
