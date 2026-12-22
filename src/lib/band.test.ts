import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  coverage,
  donationBreakdown,
  donorsByGroup,
  listNames,
  openNow,
  peopleHelped,
  recentGrowth,
  requestBreakdown,
  sparkline,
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
