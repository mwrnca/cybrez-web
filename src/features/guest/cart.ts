/** Plain rules for ordering, without React, so they are easy to test. */

export type Cart = Record<string, number>;

export const MAX_QUANTITY = 50;

export interface PricedItem {
  public_id: string;
  price: number;
  is_available: boolean;
}

export function changeQuantity(cart: Cart, id: string, step: number): Cart {
  const quantity = Math.min(MAX_QUANTITY, (cart[id] ?? 0) + step);
  const { [id]: _, ...rest } = cart;
  return quantity > 0 ? { ...rest, [id]: quantity } : rest;
}

/** What is sent. A dish that sold out meanwhile is left out. */
export function cartLines(cart: Cart, items: PricedItem[]) {
  return items
    .filter((item) => item.is_available && cart[item.public_id])
    .map((item) => ({ item_id: item.public_id, quantity: cart[item.public_id] }));
}

/** Counts in cents: 0.1 + 0.2 is not exactly 0.3 on a computer. */
export function cartTotal(cart: Cart, items: PricedItem[]): number {
  const cents = items
    .filter((item) => item.is_available)
    .reduce(
      (sum, item) =>
        sum + Math.round(item.price * 100) * (cart[item.public_id] ?? 0),
      0,
    );
  return cents / 100;
}

/**
 * A key for one order, so a bad connection never orders twice.
 * crypto.randomUUID is missing on pages without https, so make it by hand.
 */
export function newRequestKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}

/** "Table 1" to "Table 12", without the names that exist already. */
export function tableNames(
  prefix: string,
  first: number,
  last: number,
  existing: string[],
): string[] {
  const names: string[] = [];
  for (let number = first; number <= last; number += 1) {
    const name = `${prefix.trim()} ${number}`.trim();
    if (!existing.includes(name)) names.push(name);
  }
  return names;
}
