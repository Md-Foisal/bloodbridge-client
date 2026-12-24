import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { INBOX_TOPIC_LABEL, TOPIC_LABEL, badgeText, inboxEmpty, preview, replyHref, sentAt, statusOf, topicOf } from "./messages";
import { SITE_NAME } from "./site";

describe("messages inbox", () => {
  it("treats old messages as new, other topic", () => {
    assert.equal(statusOf({}), "new");
    assert.equal(statusOf({ status: "handled" }), "handled");
    assert.equal(topicOf({}), "other");
    assert.equal(topicOf({ topic: "request" }), "request");
    assert.equal(topicOf({ topic: "weird" as never }), "other");
  });
  it("cuts a preview at a word", () => {
    assert.equal(preview("short  text\nhere"), "short text here");
    const p = preview("word ".repeat(60), 50);
    assert.ok(p.endsWith("…") && p.length <= 51 && !p.includes("  "));
  });
  it("builds a reply mail with subject and quote", () => {
    const href = replyHref({ name: "Sara Khan", email: "sara+x@example.com", message: "Hello\nthere" });
    assert.ok(href.startsWith("mailto:sara%2Bx%40example.com?subject="));
    const u = new URL(href);
    assert.equal(u.searchParams.get("subject"), `Re: your message to ${SITE_NAME}`);
    assert.match(u.searchParams.get("body")!, /^Hi Sara,[\s\S]*> Hello\n> there$/);
  });
  it("words the empty state by filter and caps the badge", () => {
    assert.equal(inboxEmpty("new").title, "No new messages");
    assert.equal(inboxEmpty("").title, "No messages yet");
    assert.equal(badgeText(0), null);
    assert.equal(badgeText(undefined), null);
    assert.equal(badgeText(7), "7");
    assert.equal(badgeText(120), "99+");
  });
  it("shows the sent time in Dhaka time", () => {
    assert.equal(sentAt("2026-12-23T04:04:01.154Z"), "23 Dec 2026, 10:04 AM");
    assert.equal(sentAt("nope"), "");
  });
  it("tags reports in the inbox but keeps them out of the contact form", () => {
    assert.equal(topicOf({ topic: "report" }), "report");
    assert.equal(INBOX_TOPIC_LABEL.report, "Report");
    assert.equal("report" in TOPIC_LABEL, false);
  });
});
