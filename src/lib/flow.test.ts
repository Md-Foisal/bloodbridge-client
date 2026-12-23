import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { duration, flowLines } from "./flow";

describe("flow lines", () => {
  it("says durations the way people do", () => {
    assert.equal(duration(3), "5 min");
    assert.equal(duration(42), "40 min");
    assert.equal(duration(185), "3 h");
    assert.equal(duration(60 * 30), "1 day");
    assert.equal(duration(60 * 24 * 4.2), "4 days");
  });
  it("writes a line per step from enough data", () => {
    const l = flowLines({
      toDonor: { medianMinutes: 185, count: 20 },
      toDone: { medianMinutes: 60 * 26, count: 12 },
      doneIn24h: { share: 0.62, count: 12 },
      canceled: { share: 0.08, count: 30 },
    });
    assert.deepEqual(l, {
      pending: "Usually 3 h to find a donor",
      inprogress: "Usually 1 day from a donor's yes to done",
      done: "62% are done within a day of posting",
      canceled: "8% end canceled",
    });
  });
  it("hides a line with too little data or none", () => {
    const l = flowLines({
      toDonor: { medianMinutes: 100, count: 4 },
      toDone: { medianMinutes: null, count: 0 },
      doneIn24h: { share: 0.5, count: 5 },
      canceled: { share: null, count: 0 },
    });
    assert.equal(l.pending, null);
    assert.equal(l.inprogress, null);
    assert.equal(l.done, "50% are done within a day of posting");
    assert.equal(l.canceled, null);
    assert.deepEqual(Object.values(flowLines(undefined)), [null, null, null, null]);
  });
});
