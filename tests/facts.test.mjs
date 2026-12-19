import assert from "node:assert/strict";
import test from "node:test";
import { assertFresh, facts, lastChecked } from "../src/data/facts.ts";

const sample = { ...facts.usherCities, checked: "2026-12-12" };

test("facts expire at midnight UTC after the full seventh day", () => {
  const records = { sample };
  assert.doesNotThrow(() => assertFresh(records, new Date("2026-12-19T23:59:59.999Z")));
  assert.throws(() => assertFresh(records, new Date("2026-12-20T00:00:00Z")), /sample/);
});

test("future, malformed and unsourced facts identify which records need attention", () => {
  const now = new Date("2026-12-19T17:00:00Z");
  for (const checked of ["2026-12-20", "2026-02-30", "2026-12-19T00:00:00Z", "unknown", ""]) {
    assert.throws(() => assertFresh({ sample, badDate: { ...sample, checked } }, now), /badDate/);
  }
  assert.throws(() => assertFresh({ blankSource: { ...sample, source: "  " } }, now), /blankSource/);
});

test("a partial refresh retains the oldest check regardless of display order", () => {
  const newer = { ...sample, checked: "2026-12-18" };
  assert.equal(lastChecked([newer, sample, newer]), sample.checked);
});
