import assert from "node:assert/strict";
import { test } from "node:test";

import { getRegistrationErrorMessage } from "../src/features/auth/registrationErrors.ts";

const reply = (detail: unknown) => ({ response: { data: { detail } } });
const invalid = (field: string) => reply([{ loc: ["body", field], type: "x" }]);

test("signup errors tell the person what to fix", () => {
  const cases: [unknown, RegExp][] = [
    [invalid("password"), /at least 8 characters/],
    [invalid("email"), /valid email/],
    [invalid("full_name"), /your name/],
    [reply("Email already exists"), /already exists.*signing in/],
    [reply("Too many requests. Please try again later."), /Too many requests/],
    [{ code: "ERR_NETWORK" }, /Unable to connect/],
    [new Error("boom"), /Registration failed/],
    [undefined, /Registration failed/],
  ];
  for (const [error, expected] of cases) {
    assert.match(getRegistrationErrorMessage(error), expected);
  }
});
