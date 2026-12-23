import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CANCEL_FROM, CANCEL_LINE, CANCEL_LINES, DEFAULT_VIEWER, FLOW_LINES, FLOW_VIEWERS } from "./flow-roles";

describe("flow roles", () => {
  it("has one line for every person at every step", () => {
    for (const step of ["pending", "inprogress", "done"] as const)
      for (const v of FLOW_VIEWERS) assert.ok(FLOW_LINES[step][v.value].length > 10, `${step}/${v.value}`);
    for (const v of FLOW_VIEWERS) assert.ok(CANCEL_LINES[v.value]);
  });
  it("starts on Everyone", () => assert.equal(DEFAULT_VIEWER, "everyone"));
  it("never says the requester can cancel a pending request", () => {
    // server: the requester may only move inprogress -> done or canceled
    assert.doesNotMatch(FLOW_LINES.pending.family, /cancel/i);
    assert.match(CANCEL_LINE, /once a donor has confirmed/);
    assert.deepEqual(CANCEL_FROM, ["pending", "inprogress"]);
  });
  it("keeps copy short and free of exclamation marks", () => {
    const all = [...Object.values(FLOW_LINES).flatMap((x) => Object.values(x)), CANCEL_LINE, ...Object.values(CANCEL_LINES)];
    for (const line of all) {
      assert.ok(line.length <= 110, line);
      assert.doesNotMatch(line, /!/);
    }
  });
});
