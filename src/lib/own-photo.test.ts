import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { canOptimize, ownPhoto } from "./own-photo";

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
  it("drops facebook photo links once they expire", () => {
    const now = Date.UTC(2026, 11, 25) ;
    const sec = now / 1000;
    const fb = (ext: number) => `https://platform-lookaside.fbsbx.com/platform/profilepic/?asid=1&height=50&width=50&ext=${ext}&hash=x`;
    assert.equal(ownPhoto(fb(sec + 3600), now), fb(sec + 3600));
    assert.equal(ownPhoto(fb(sec - 1), now), undefined);
    const cdn = (oe: number) => `https://scontent.xx.fbcdn.net/v/t1/p50x50/a.jpg?oh=1&oe=${oe.toString(16).toUpperCase()}`;
    assert.equal(ownPhoto(cdn(sec - 60), now), undefined);
    assert.equal(ownPhoto(cdn(sec + 60), now), cdn(sec + 60));
    assert.equal(ownPhoto("https://lh3.googleusercontent.com/a/abc=s96-c", now), "https://lh3.googleusercontent.com/a/abc=s96-c");
  });
  it("lets next/image resize only hosts it is set up for", () => {
    assert.equal(canOptimize("/demo-avatars/a.webp"), true);
    assert.equal(canOptimize("https://i.ibb.co/x/a.jpg"), true);
    assert.equal(canOptimize("https://platform-lookaside.fbsbx.com/platform/profilepic/?asid=1"), true);
    assert.equal(canOptimize("https://scontent-sin6-1.xx.fbcdn.net/a.jpg"), true);
    assert.equal(canOptimize("https://lh3.googleusercontent.com/a/x"), true);
    assert.equal(canOptimize("https://example.com/me.jpg"), false);
  });
});
