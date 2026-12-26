import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { enabledSocial, socialButtons } from "./social";

describe("enabledSocial", () => {
  it("lists a provider only when both its keys are set", () => {
    assert.deepEqual(enabledSocial({}), []);
    assert.deepEqual(enabledSocial({ GOOGLE_CLIENT_ID: "a" }), []);
    assert.deepEqual(enabledSocial({ GOOGLE_CLIENT_ID: "a", GOOGLE_CLIENT_SECRET: "b" }), ["google"]);
    assert.deepEqual(enabledSocial({ GOOGLE_CLIENT_ID: "a", GOOGLE_CLIENT_SECRET: "b", FACEBOOK_CLIENT_ID: "c", FACEBOOK_CLIENT_SECRET: "d" }), ["google", "facebook"]);
  });
  it("shows a button for google only, never facebook", () => {
    const all = { GOOGLE_CLIENT_ID: "a", GOOGLE_CLIENT_SECRET: "b", FACEBOOK_CLIENT_ID: "c", FACEBOOK_CLIENT_SECRET: "d" };
    assert.deepEqual(socialButtons(all), ["google"]);
    assert.deepEqual(socialButtons({ FACEBOOK_CLIENT_ID: "c", FACEBOOK_CLIENT_SECRET: "d" }), []);
    assert.deepEqual(socialButtons({}), []);
  });
});
