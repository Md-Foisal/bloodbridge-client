// the profile header's "Edit profile" button and the profile form live in different components.
// the header calls openProfileEdit(), the form listens with useProfileEditRequest()
const EVENT = "profile:edit";

// the form may not be awake yet on a fresh load (it hydrates when it comes near the screen), so the
// request is also left as a flag the form picks up when it mounts, and the page scrolls to it
let pending = false;

export function openProfileEdit() {
  pending = true;
  window.dispatchEvent(new Event(EVENT));
  if (pending) document.getElementById("profile-form")?.scrollIntoView({ block: "start" });
}

// true once: the form calls it when it mounts or hears the event
export function takeProfileEdit() {
  const was = pending;
  pending = false;
  return was;
}

export const PROFILE_EDIT_EVENT = EVENT;
