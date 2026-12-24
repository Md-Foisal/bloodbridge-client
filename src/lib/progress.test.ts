import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { requestProgress, stepTime } from "./progress";

const base = { createdAt: "2026-12-20T08:00:00.000Z", statusHistory: [] };
const states = (r: Parameters<typeof requestProgress>[0]) => requestProgress(r).map((s) => `${s.key}:${s.state}`).join(" ");

describe("request progress", () => {
  it("waits for a donor while pending", () => {
    assert.equal(states({ ...base, status: "pending" }), "posted:done confirmed:current donated:todo thanked:todo");
  });
  it("counts donors on a request for more than one bag", () => {
    const steps = requestProgress({ ...base, status: "inprogress", unitsNeeded: 3, confirmedCount: 2, donors: [{ id: "d", name: "A", email: "a@x.y", at: "2026-12-21T09:00:00.000Z" }] });
    assert.equal(steps[1].label, "Donor confirmed (2 of 3)");
    assert.equal(steps[1].at, "2026-12-21T09:00:00.000Z");
    assert.equal(steps[2].state, "current");
  });
  it("is complete once the requester says thank you", () => {
    assert.equal(states({ ...base, status: "done", doneAt: "2026-12-22T10:00:00.000Z", thankedAt: "2026-12-22T11:00:00.000Z" }), "posted:done confirmed:done donated:done thanked:done");
  });
  it("uses the status history for older requests without a done time", () => {
    const steps = requestProgress({ ...base, status: "done", statusHistory: [{ status: "done", at: "2026-12-22T10:00:00.000Z", by: "u" }] });
    assert.equal(steps[2].at, "2026-12-22T10:00:00.000Z");
    assert.equal(steps[3].state, "current");
  });
  it("ends with canceled", () => {
    assert.equal(states({ ...base, status: "canceled", canceledAt: "2026-12-21T10:00:00.000Z" }), "posted:done confirmed:todo canceled:canceled");
  });
  it("writes step times in Dhaka time", () => {
    assert.equal(stepTime("2026-12-22T10:00:00.000Z"), "22 Dec, 4:00 PM");
    assert.equal(stepTime("2026-12-22T18:30:00.000Z"), "23 Dec, 12:30 AM");
    assert.equal(stepTime(null), null);
  });
});
