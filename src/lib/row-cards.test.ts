import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { requestRowCard, userRowCard } from "./row-cards";
import type { DonationRequest, Me } from "./types";

const req = (over: Partial<DonationRequest> = {}) =>
  ({
    _id: "r1", recipientName: "Abdul Malek", requesterName: "Tahsin", requesterEmail: "t@x", recipientDistrict: "Rangamati",
    recipientUpazila: "Kawkhali", bloodGroup: "B+", donationDate: "2026-12-26", donationTime: "18:30", urgency: "critical", status: "pending",
    ...over,
  }) as DonationRequest;
const keys = (a: { key: string }[]) => a.map((x) => x.key);

describe("request row card", () => {
  it("gives the owner done and cancel only while in progress", () => {
    assert.deepEqual(keys(requestRowCard(req(), "owner").actions), ["view", "edit", "delete", "again"]);
    assert.deepEqual(keys(requestRowCard(req({ status: "inprogress" }), "owner").actions), ["done", "cancel", "view", "edit", "delete", "again"]);
    assert.deepEqual(keys(requestRowCard(req({ status: "done" }), "owner").actions), ["view", "edit", "delete", "again"]);
  });
  it("lets a volunteer change the status and view, nothing else", () => {
    assert.deepEqual(keys(requestRowCard(req(), "volunteer").actions), ["status", "view"]);
  });
  it("gives the admin everything but the owner's shortcuts", () => {
    assert.deepEqual(keys(requestRowCard(req({ status: "inprogress" }), "admin").actions), ["status", "view", "edit", "delete"]);
  });
  it("writes the date and place line and hides urgency once closed", () => {
    const c = requestRowCard(req(), "admin");
    assert.equal(c.meta, "26 Dec 2026, 6:30 PM · Kawkhali, Rangamati");
    assert.equal(c.by, "by Tahsin");
    assert.equal(c.urgency, "critical");
    assert.equal(requestRowCard(req({ status: "done" }), "admin").urgency, undefined);
    assert.equal(requestRowCard(req(), "owner").by, null);
  });
});

describe("user row card", () => {
  const u = (over: Partial<Me> = {}) => ({ id: "u1", name: "Rafi", email: "r@x", role: "donor", status: "active", ...over }) as Me;
  it("offers the right changes", () => {
    assert.deepEqual(keys(userRowCard(u(), false).actions), ["block", "make-volunteer", "make-admin"]);
    assert.deepEqual(keys(userRowCard(u({ role: "admin", status: "blocked" }), false).actions), ["unblock"]);
    assert.deepEqual(userRowCard(u(), true).actions, []);
    assert.equal(userRowCard(u({ role: "volunteer" }), false).meta, "Volunteer · Active");
  });
});
