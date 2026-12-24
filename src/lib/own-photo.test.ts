import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ownPhoto } from "./own-photo";

describe("ownPhoto", () => {
  it("keeps uploaded photos and drops stock portraits", () => {
    assert.equal(ownPhoto("https://i.ibb.co/abc/me.jpg"), "https://i.ibb.co/abc/me.jpg");
    assert.equal(ownPhoto("https://randomuser.me/api/portraits/women/12.jpg"), undefined);
    assert.equal(ownPhoto("https://cdn.randomuser.me/x.jpg"), undefined);
    assert.equal(ownPhoto(""), undefined);
    assert.equal(ownPhoto(null), undefined);
    assert.equal(ownPhoto("not a url"), undefined);
  });
  it("serves the site's own demo portraits from this site", () => {
    assert.equal(ownPhoto("https://joinbloodbridge.vercel.app/demo-avatars/amina.webp"), "/demo-avatars/amina.webp");
    assert.equal(ownPhoto("https://joinbloodbridge.vercel.app/other/x.webp"), "https://joinbloodbridge.vercel.app/other/x.webp");
  });
});
