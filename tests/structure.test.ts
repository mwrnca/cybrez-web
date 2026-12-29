import assert from "node:assert/strict";
import { test } from "node:test";

import {
  flattenTree,
  fromDraft,
  notificationPath,
  suggestedUnits,
  toDraft,
  unitPath,
  withBelow,
} from "../src/features/organizations/structure.ts";

const units = [
  { public_id: "public", parent_unit_id: "law", name: "Public Law" },
  { public_id: "business", parent_unit_id: null, name: "Business" },
  { public_id: "law", parent_unit_id: null, name: "Law" },
];

test("departments are listed under the one above them", () => {
  assert.deepEqual(
    flattenTree(units).map(({ unit, depth }) => [unit.name, depth]),
    [["Business", 0], ["Law", 0], ["Public Law", 1]],
  );
  assert.deepEqual(unitPath(units, "public").map((unit) => unit.name), [
    "Law",
    "Public Law",
  ]);
  assert.deepEqual([...withBelow(units, "law")].sort(), ["law", "public"]);
});

test("a department whose parent is missing is still shown", () => {
  const rows = flattenTree([{ public_id: "a", parent_unit_id: "gone", name: "A" }]);
  assert.equal(rows.length, 1);
});

test("unticking a school also leaves out its departments", () => {
  const draft = toDraft(suggestedUnits("school", "higher"));
  draft[0].chosen = false;
  const saved = fromDraft(draft);
  assert.equal(saved.some((unit) => unit.name === "School of Law"), false);
  assert.equal(saved.some((unit) => unit.name === "Public Law"), false);
  assert.equal(saved[0].children?.length, 2);
});

test("the departments that run a page keep their hidden key", () => {
  const keys = (type: "hotel" | "logistics" | "school") =>
    suggestedUnits(type).flatMap((unit) => unit.function ?? []);
  assert.deepEqual(keys("hotel"), ["front_office", "housekeeping", "food_beverage", "kitchen"]);
  assert.deepEqual(keys("logistics"), ["dispatch", "fleet"]);
  assert.deepEqual(keys("school"), ["registry"]);
});

test("a notification opens the right page", () => {
  assert.equal(notificationPath("staff_request", "org:9"), "/organizations/org/requests");
  assert.equal(notificationPath("task_review", "7"), "/tasks/7");
  assert.equal(notificationPath("task_review", null), null);
  assert.equal(notificationPath("something_new", "7"), null);
});
