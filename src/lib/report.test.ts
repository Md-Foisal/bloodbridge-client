import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { REPORT_REASONS, reportLabel } from "./report";

describe("report reasons", () => {
  it("has the four reasons and a safe label", () => {
    assert.deepEqual(REPORT_REASONS.map((r) => r.value), ["money", "fake", "filled", "other"]);
    assert.equal(reportLabel("money"), "Asking for money");
    assert.equal(reportLabel("weird"), "Other");
  });
});
