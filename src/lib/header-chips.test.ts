import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { confirmLine, messageChips, requestChips, userChips } from "./header-chips";

describe("header chips", () => {
  it("lists the total and the statuses that have requests", () => {
    const c = requestChips({ total: 6, byStatus: { pending: 2, inprogress: 1, done: 2, canceled: 0 } }, "");
    assert.deepEqual(c?.map((x) => x.text), ["6 total", "2 Pending", "1 In progress", "2 Done"]);
    assert.equal(c?.[0].pressed, true);
    const f = requestChips({ total: 6, byStatus: { pending: 2 } }, "canceled");
    assert.deepEqual(f?.map((x) => [x.text, x.pressed]), [["6 total", false], ["2 Pending", false], ["0 Canceled", true]]);
    assert.equal(requestChips(undefined, ""), null);
  });
  it("counts users, blocked and volunteers", () => {
    const c = userChips({ total: 83, blocked: 2, volunteers: 1 }, { status: "blocked", role: "" });
    assert.deepEqual(c?.map((x) => x.text), ["83 users", "2 blocked", "1 volunteer"]);
    assert.deepEqual(c?.map((x) => x.pressed), [false, true, false]);
  });
  it("puts new before total for messages", () => {
    assert.deepEqual(messageChips({ new: 3, total: 6 }, "new")?.map((x) => [x.text, x.pressed]), [["3 new", true], ["6 total", false]]);
  });
  it("words the overview line", () => {
    assert.equal(confirmLine(0), "All caught up");
    assert.equal(confirmLine(1), "1 request needs your confirmation");
    assert.equal(confirmLine(3), "3 requests need your confirmation");
  });
});
