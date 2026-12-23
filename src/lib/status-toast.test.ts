import assert from "node:assert/strict";
import { test } from "node:test";
import { statusToast } from "./constants";

test("status toasts read the same everywhere", () => {
  assert.equal(statusToast("inprogress"), "Marked in progress");
  assert.equal(statusToast("done"), "Marked done");
  assert.equal(statusToast("canceled"), "Canceled");
  assert.equal(statusToast("pending"), "Marked pending");
});
