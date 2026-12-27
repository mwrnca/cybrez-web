import assert from "node:assert/strict";
import { test } from "node:test";

import { dayKey, fromLocalInput, monthDays, toLocalInput } from "../src/utils/dates.ts";

test("a month starts on Monday and has whole weeks", () => {
  const december = monthDays("2026-12"); // 1 December 2026 is a Tuesday
  assert.equal(december[0], "2026-11-30");
  assert.equal(december.at(-1), "2027-01-03");
  assert.equal(december.length, 35);
  assert.equal(monthDays("2027-02").length, 28); // starts on a Monday
  assert.equal(monthDays("2026-08").length, 42); // starts on a Saturday
});

test("a form time survives the trip to the server and back", () => {
  const typed = "2026-12-27T23:30";
  assert.equal(toLocalInput(fromLocalInput(typed)), typed);
  assert.equal(dayKey(fromLocalInput(typed)), "2026-12-27");
});
