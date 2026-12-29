import assert from "node:assert/strict";
import { test } from "node:test";

import {
  cartLines,
  cartTotal,
  changeQuantity,
  MAX_QUANTITY,
  newRequestKey,
  tableNames,
} from "../src/features/guest/cart.ts";
import { FUNCTIONS, suggestedUnits } from "../src/features/organizations/structure.ts";
import { formatMoney } from "../src/utils/money.ts";

const menu = [
  { public_id: "tea", price: 0.1, is_available: true },
  { public_id: "soup", price: 0.2, is_available: true },
  { public_id: "fish", price: 900, is_available: false },
];

test("plus and minus change the order", () => {
  let cart = changeQuantity({}, "tea", 1);
  cart = changeQuantity(cart, "tea", 1);
  assert.deepEqual(cart, { tea: 2 });
  cart = changeQuantity(changeQuantity(cart, "tea", -1), "tea", -1);
  assert.deepEqual(cart, {});
  assert.deepEqual(changeQuantity({ tea: MAX_QUANTITY }, "tea", 1), {
    tea: MAX_QUANTITY,
  });
});

test("the total is exact, and leaves out what is sold out", () => {
  const cart = { tea: 1, soup: 1, fish: 2, gone: 4 };
  assert.equal(cartTotal(cart, menu), 0.3);
  assert.deepEqual(cartLines(cart, menu), [
    { item_id: "tea", quantity: 1 },
    { item_id: "soup", quantity: 1 },
  ]);
});

test("every order has its own key", () => {
  const key = newRequestKey();
  assert.match(
    key,
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
  );
  assert.notEqual(key, newRequestKey());
});

test("adding many tables skips the ones that exist", () => {
  assert.deepEqual(tableNames(" Table ", 1, 3, ["Table 2"]), ["Table 1", "Table 3"]);
  assert.deepEqual(tableNames("Table", 5, 4, []), []);
});

test("money shows cents only when there are any", () => {
  assert.equal(formatMoney(1250, "KES"), "KES 1,250");
  assert.equal(formatMoney(12.5, "USD"), "USD 12.50");
});

test("a restaurant starts with a kitchen", () => {
  assert.equal(suggestedUnits("restaurant")[0].function, "kitchen");
  assert.ok(
    suggestedUnits("hotel").some((unit) => unit.function === "kitchen"),
  );
  assert.ok(FUNCTIONS.restaurant?.kitchen);
});
