import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  bandChanges,
  compareMonths,
  coverage,
  donationBreakdown,
  formatCount,
  donorsByGroup,
  listNames,
  openNow,
  peopleHelped,
  pointLabel,
  rangeGrowth,
  recentGrowth,
  requestBreakdown,
  sparkline,
  sparkPoints,
  STEP_TARGETS,
  updatedLabel,
} from "./band";

describe("peopleHelped", () => {
  it("counts three people per donation", () => {
    assert.equal(peopleHelped(17), "up to 51 people helped");
    assert.equal(peopleHelped(1000), "up to 3,000 people helped");
  });
  it("says nothing before the first donation", () => {
    assert.equal(peopleHelped(0), null);
  });
});

describe("openNow", () => {
  it("reads the current open count", () => {
    assert.equal(openNow(30), "30 open right now");
    assert.equal(openNow(0), "None open right now");
  });
});

describe("recentGrowth", () => {
  it("prefers the month, falls back to the week, else nothing", () => {
    assert.equal(recentGrowth({ thisMonth: 12, thisWeek: 3 }), "+12 this month");
    assert.equal(recentGrowth({ thisMonth: 0, thisWeek: 3 }), "+3 this week");
    assert.equal(recentGrowth({ thisMonth: 0, thisWeek: 0 }), null);
  });
});

describe("sparkline", () => {
  it("keeps the order and drops an all-zero line", () => {
    assert.deepEqual(sparkline([{ month: "2026-11", count: 2 }, { month: "2026-12", count: 5 }]), [2, 5]);
    assert.deepEqual(sparkline([{ month: "2026-11", count: 0 }, { month: "2026-12", count: 0 }]), []);
  });
});

describe("coverage", () => {
  const all = [
    { id: "1", name: "Bandarban" },
    { id: "2", name: "Rangamati" },
    { id: "3", name: "Dhaka" },
    { id: "4", name: "Khulna" },
    { id: "5", name: "Sylhet" },
  ];
  it("names one missing district", () => {
    const c = coverage(["2", "3", "4", "5"], all);
    assert.equal(c.label, "4/5 districts");
    assert.equal(c.missingLabel, "Missing: Bandarban");
  });
  it("shortens a long missing list", () => {
    assert.equal(coverage(["5"], all).missingLabel, "Missing: Bandarban, Rangamati and 2 more");
  });
  it("has no missing line when every district is covered", () => {
    const c = coverage(["1", "2", "3", "4", "5"], all);
    assert.equal(c.label, "5/5 districts");
    assert.equal(c.missingLabel, null);
  });
  it("ignores ids that are not districts", () => {
    assert.equal(coverage(["1", "2", "3", "4", "5", "99"], all).label, "5/5 districts");
  });
});

describe("listNames", () => {
  it("joins names like a sentence", () => {
    assert.equal(listNames(["A"]), "A");
    assert.equal(listNames(["A", "B"]), "A and B");
    assert.equal(listNames(["A", "B", "C"]), "A, B and 1 more");
    assert.equal(listNames([]), "");
  });
});

describe("breakdowns", () => {
  it("lists requests by status in story order", () => {
    const rows = requestBreakdown({ pending: 30, inprogress: 4, done: 17, canceled: 2 });
    assert.deepEqual(rows.map((r) => r.text), ["30 open", "4 in progress", "17 done", "2 canceled"]);
  });
  it("gives all 8 groups with shares of the biggest", () => {
    const rows = donorsByGroup([{ bloodGroup: "O+", count: 10 }, { bloodGroup: "AB-", count: 1 }]);
    assert.equal(rows.length, 8);
    assert.deepEqual(rows.map((r) => r.bloodGroup), ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]);
    assert.equal(rows.find((r) => r.bloodGroup === "O+")?.share, 1);
    assert.equal(rows.find((r) => r.bloodGroup === "AB-")?.share, 0.1);
    assert.equal(rows.find((r) => r.bloodGroup === "A+")?.text, "A+ 0");
    assert.ok(donorsByGroup([]).every((r) => r.share === 0));
  });
  it("puts donations this month next to all time", () => {
    assert.equal(donationBreakdown({ thisMonth: 4, total: 17 }), "4 this month · 17 all time");
  });
});

describe("updatedLabel", () => {
  const at = "2026-12-23T10:00:00.000Z";
  const t = Date.parse(at);
  it("reads the age of the numbers", () => {
    assert.equal(updatedLabel(at, t + 20_000), "Updated just now");
    assert.equal(updatedLabel(at, t + 3 * 60_000), "Updated 3 min ago");
    assert.equal(updatedLabel(at, t + 2 * 3600_000), "Updated 2h ago");
  });
  it("is empty until the browser clock is known", () => {
    assert.equal(updatedLabel(at, null), "");
    assert.equal(updatedLabel(null, t), "");
  });
});

// 23 December 2026, noon in Dhaka
const DEC23 = Date.parse("2026-12-23T06:00:00Z");

describe("compareMonths", () => {
  it("compares the pace per day while the month runs", () => {
    // 23 days in, 23 so far = 1/day; November 30 days, 15 = 0.5/day -> double
    assert.deepEqual(compareMonths(23, 15, DEC23), { direction: "up", text: "↑ 100% vs November", tone: "positive" });
  });
  it("does not call an early month a drop when the pace is the same", () => {
    // 23 days at 0.5/day vs November 15 in 30 days
    assert.equal(compareMonths(11.5, 15, DEC23).direction, "flat");
    assert.equal(compareMonths(11.5, 15, DEC23).text, "Same pace as November");
  });
  it("marks a slower month as down but keeps it neutral", () => {
    const c = compareMonths(5, 30, DEC23);
    assert.equal(c.direction, "down");
    assert.match(c.text, /^↓ \d+% vs November$/);
    assert.equal(c.tone, "neutral");
  });
  it("is neutral with nothing to compare", () => {
    assert.deepEqual(compareMonths(4, 0, DEC23), { direction: "none", text: "Nothing in November to compare", tone: "neutral" });
    assert.equal(compareMonths(4, undefined, DEC23).direction, "none");
  });
  it("looks back to December of last year in January", () => {
    assert.match(compareMonths(1, 10, Date.parse("2027-01-10T06:00:00Z")).text, /December$/);
  });
});

describe("rangeGrowth", () => {
  const s = { thisMonth: 12, thisWeek: 3, rangeCount: 5 };
  it("says so far for the running month", () => {
    assert.equal(rangeGrowth("6m", s, []), "+12 this month so far");
    assert.equal(rangeGrowth("6m", { thisMonth: 0, thisWeek: 2 }, []), "+2 this week");
    assert.equal(rangeGrowth("6m", { thisMonth: 0, thisWeek: 0 }, []), null);
  });
  it("adds up the 7 daily points when the server sends no sum", () => {
    const days = [1, 0, 2, 2, 1, 0, 0].map((count, i) => ({ key: `2026-12-${17 + i}`, count }));
    assert.equal(rangeGrowth("7d", { thisMonth: 9, thisWeek: 99 }, days), "+6 in the last 7 days");
  });
  it("uses the last 7 days for the week range", () => {
    assert.equal(rangeGrowth("7d", s, []), "+5 in the last 7 days");
    assert.equal(rangeGrowth("7d", { thisMonth: 0, thisWeek: 0, rangeCount: 0 }, []), null);
  });
  it("names the first month for all time", () => {
    assert.equal(rangeGrowth("all", s, [{ key: "2026-06", count: 0 }, { key: "2026-07", count: 8 }]), "since July 2026");
    assert.equal(rangeGrowth("all", s, [{ key: "2026-07", count: 0 }]), null);
  });
});

describe("sparkPoints", () => {
  it("labels months and days for the tooltip", () => {
    assert.equal(pointLabel("2026-11"), "November");
    assert.equal(pointLabel("2026-12-03"), "3 Dec");
    assert.deepEqual(sparkPoints([{ key: "2026-11", count: 15 }, { key: "2026-12", count: 20 }]).map((p) => p.text), ["November: 15", "December: 20"]);
    assert.deepEqual(sparkPoints([{ key: "2026-11", count: 0 }]), []);
  });
});

describe("bandChanges", () => {
  const a = { donors: 81, requests: 71, donations: 24, reach: 61 };
  it("reports only the steps that moved", () => {
    assert.deepEqual(bandChanges(a, { ...a, requests: 74, reach: 60 }), {
      requests: { from: 71, to: 74, delta: 3, text: "+3" },
      reach: { from: 61, to: 60, delta: -1, text: "−1" },
    });
  });
  it("is empty on the first load and when nothing changed", () => {
    assert.deepEqual(bandChanges(null, a), {});
    assert.deepEqual(bandChanges(a, { ...a }), {});
  });
});

describe("STEP_TARGETS", () => {
  it("leads each step to its page or section", () => {
    assert.equal(STEP_TARGETS.donors.href, "/search");
    assert.equal(STEP_TARGETS.requests.href, "/donation-requests");
    assert.equal(STEP_TARGETS.donations.href, "/#how-it-works");
    assert.equal(STEP_TARGETS.reach.focusId, "map");
  });
});

describe("formatCount", () => {
  it("groups thousands", () => {
    assert.equal(formatCount(1234), "1,234");
    assert.equal(formatCount(7), "7");
  });
});
