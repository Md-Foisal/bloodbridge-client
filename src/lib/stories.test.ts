import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { quoteError, storyActions, storyDetail, storyInitials, storyTabs, type PublicStory } from "./stories";

const s = (p: Partial<PublicStory> & { u?: Partial<PublicStory["user"]> }): PublicStory => ({ id: "1", role: "donor", quote: "x", ...p, user: { name: "Mostafizur Rahman", ...p.u } });

describe("stories", () => {
  it("writes the line under the name from live data", () => {
    assert.equal(storyDetail(s({ u: { bloodGroup: "O-" }, donations: 11 })), "O− donor, 11 donations");
    assert.equal(storyDetail(s({ u: { bloodGroup: "A+" }, donations: 1 })), "A+ donor, 1 donation");
    assert.equal(storyDetail(s({ role: "family", request: { recipientName: "Rahim", hospital: "City Hospital", status: "done" } })), "Request for Rahim at City Hospital, done");
    assert.equal(storyDetail(s({ role: "volunteer", u: { district: "Sylhet" } })), "Volunteer in Sylhet");
    assert.equal(storyDetail(s({ role: "volunteer", u: { district: "Mymensingh" }, requestsHandled: 10 })), "Volunteer in Mymensingh, 10 requests handled");
    assert.equal(storyDetail(s({ role: "volunteer" })), "Volunteer");
  });
  it("keeps the newest story per role, in donor, family, volunteer order", () => {
    const tabs = storyTabs([
      s({ id: "v", role: "volunteer", publishedAt: "2026-12-01" }),
      s({ id: "d1", role: "donor", publishedAt: "2026-12-01" }),
      s({ id: "d2", role: "donor", publishedAt: "2026-12-20" }),
    ]);
    assert.deepEqual(tabs.map((t) => t.id), ["d2", "v"]);
    assert.deepEqual(storyTabs([]), []);
  });
  it("checks the quote length", () => {
    assert.match(quoteError("too short") ?? "", /at least 40/);
    assert.equal(quoteError("a".repeat(40)), null);
    assert.match(quoteError("a".repeat(321)) ?? "", /under 320/);
  });
  it("makes initials", () => {
    assert.equal(storyInitials("Ayesha Siddiqua"), "AS");
  });
  it("offers publish and hide by tab, delete always", () => {
    assert.deepEqual(storyActions("pending").map((a) => a.key), ["publish", "hide", "delete"]);
    assert.deepEqual(storyActions("published").map((a) => a.key), ["hide", "delete"]);
    assert.deepEqual(storyActions("hidden").map((a) => a.key), ["publish", "delete"]);
  });
});
