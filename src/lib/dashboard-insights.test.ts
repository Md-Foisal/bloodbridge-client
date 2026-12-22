import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { lowestGroup, peakStrip, whenLabel } from "./dashboard-insights";
import { parseSnapshot } from "./snapshot";

describe("dashboard insights", () => {
  it("writes the peak day strip", () => {
    assert.equal(peakStrip({ peakDay: { date: "2026-12-18", count: 4 }, averagePerDay: 2.3 })?.text, "Peak day: 18 Dec, 4 requests · 2.3 a day on average");
    assert.equal(peakStrip({ peakDay: { date: "2026-12-18", count: 0 }, averagePerDay: 0 }), null);
    assert.equal(peakStrip({}), null);
  });
  it("finds the lowest group and warns only when it is far below", () => {
    const g = [
      { bloodGroup: "A+", count: 14 }, { bloodGroup: "A-", count: 1 }, { bloodGroup: "B+", count: 23 }, { bloodGroup: "O+", count: 13 },
    ] as const;
    const low = lowestGroup([...g]);
    assert.equal(low?.text, "Lowest group: A−, 1 donor");
    assert.equal(low?.warn, true);
    assert.equal(lowestGroup([{ bloodGroup: "A+", count: 5 }, { bloodGroup: "B+", count: 6 }])?.warn, false);
    assert.equal(lowestGroup([]), null);
  });
  it("names the donation day in Dhaka time", () => {
    const now = Date.parse("2026-12-23T20:00:00Z"); // 24 Dec, 2 am in Dhaka
    assert.equal(whenLabel("2026-12-24", "18:30", now), "Today, 18:30");
    assert.equal(whenLabel("2026-12-25", "10:00", now), "Tomorrow, 10:00");
    assert.equal(whenLabel("2026-12-28", "", now), "28 Dec");
  });
});

describe("dashboard snapshot", () => {
  it("reads fresh data and drops old or broken data", () => {
    assert.deepEqual(parseSnapshot(JSON.stringify({ at: Date.now(), data: { a: 1 } })), { a: 1 });
    assert.equal(parseSnapshot(JSON.stringify({ at: Date.now() - 30 * 86_400_000, data: { a: 1 } })), undefined);
    assert.equal(parseSnapshot("{bad"), undefined);
    assert.equal(parseSnapshot(null), undefined);
  });
});
