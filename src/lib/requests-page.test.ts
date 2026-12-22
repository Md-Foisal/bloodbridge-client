import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { activeChips, nextState, readRequestsState, requestsEmpty, requestsSearch, requestsStrip, splitLanes } from "./requests-page";

const params = (s: string) => new URLSearchParams(s);

describe("requests page address", () => {
  it("reads filters, sort and page, dropping anything unknown", () => {
    assert.deepEqual(readRequestsState(params("bloodGroup=O-&sort=soonest&page=3&urgency=nope")), {
      bloodGroup: "O-", districtId: "", urgency: "", sort: "soonest", page: 3,
    });
    assert.equal(readRequestsState(params("sort=random&page=-2")).sort, "urgent");
    assert.equal(readRequestsState(params("page=1.5")).page, 1);
  });
  it("writes a short address and round-trips", () => {
    const s = readRequestsState(params("bloodGroup=AB%2B&urgency=critical&sort=newest&page=2"));
    assert.equal(requestsSearch(s), "?bloodGroup=AB%2B&urgency=critical&sort=newest&page=2");
    assert.deepEqual(readRequestsState(params(requestsSearch(s).slice(1))), s);
    assert.equal(requestsSearch(readRequestsState(params(""))), "");
  });
  it("goes back to page 1 when a filter or the sort changes", () => {
    const s = readRequestsState(params("page=4"));
    assert.equal(nextState(s, { sort: "soonest" }).page, 1);
    assert.equal(nextState(s, { bloodGroup: "A+" }).page, 1);
    assert.equal(nextState(s, { page: 5 }).page, 5);
  });
});

describe("requests page parts", () => {
  it("writes the live strip", () => {
    assert.equal(requestsStrip({ open: 30, critical: 4, urgent: 14 })?.text, "30 open · 4 critical · 14 urgent");
    assert.equal(requestsStrip({ open: 2, critical: 0, urgent: 0 })?.text, "2 open");
    assert.equal(requestsStrip(undefined), null);
  });
  it("lists the active filters as chips", () => {
    const s = readRequestsState(params("bloodGroup=O-&districtId=47&urgency=critical"));
    assert.deepEqual(activeChips(s).map((c) => c.key), ["bloodGroup", "districtId", "urgency"]);
    assert.equal(activeChips(s)[0].label, "O−");
    assert.ok(activeChips(s)[1].label.length > 2);
  });
  it("puts critical requests in their own lane only for the urgent sort", () => {
    const rows = [{ urgency: "critical" }, { urgency: "normal" }, { urgency: "critical" }];
    assert.equal(splitLanes(rows, "urgent").critical.length, 2);
    assert.equal(splitLanes(rows, "urgent").rest.length, 1);
    assert.equal(splitLanes(rows, "newest").critical.length, 0);
    assert.equal(splitLanes(rows, "newest").rest.length, 3);
  });
  it("says why the list is empty", () => {
    assert.equal(requestsEmpty(readRequestsState(params("bloodGroup=O-"))).filtered, true);
    assert.equal(requestsEmpty(readRequestsState(params(""))).action.label, "Post a request");
  });
});
