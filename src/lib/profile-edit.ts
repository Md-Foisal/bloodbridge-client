// the profile header's "Edit profile" button and the profile form live in different components.
// the header calls openProfileEdit(), the form listens with useProfileEditRequest()
const EVENT = "profile:edit";

export function openProfileEdit() {
  window.dispatchEvent(new Event(EVENT));
}

export const PROFILE_EDIT_EVENT = EVENT;
