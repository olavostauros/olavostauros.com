import assert from "node:assert/strict";
import test from "node:test";
import { assertFresh, facts, lastChecked } from "../src/data/facts.ts";

const now = new Date("2026-12-19T17:00:00Z");
const sample = { ...facts.usherCities, checked: "2026-12-12" };

test("facts accept the entire seventh day, but reject stale, future and invalid dates", () => {
  assert.doesNotThrow(() => assertFresh({ sample }, now));
  for (const checked of ["2026-12-11", "2026-12-20", "2026-02-30", "unknown", ""]) {
    assert.throws(() => assertFresh({ sample, invalid: { ...sample, checked } }, now), /invalid/);
  }
  assert.throws(() => assertFresh({ missing: { ...sample, source: "  " } }, now), /missing/);
});

test("the footer uses the oldest date after a partial refresh", () => {
  assert.equal(lastChecked([{ ...sample, checked: "2026-12-18" }, sample]), sample.checked);
});
