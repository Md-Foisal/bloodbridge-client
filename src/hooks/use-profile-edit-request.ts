"use client";

import { useEffect, useRef } from "react";
import { PROFILE_EDIT_EVENT, takeProfileEdit } from "@/lib/profile-edit";

// the form turns on edit mode, scrolls into view and puts the cursor in the name field
export function useProfileEditRequest(startEditing: () => void, formId = "profile-form") {
  const cb = useRef(startEditing);
  useEffect(() => {
    cb.current = startEditing;
  });
  useEffect(() => {
    function onEdit() {
      takeProfileEdit();
      cb.current();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // wait a frame so the fields are enabled before focusing
      requestAnimationFrame(() => {
        const form = document.getElementById(formId);
        form?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        form?.querySelector<HTMLInputElement>("#name")?.focus({ preventScroll: true });
      });
    }
    window.addEventListener(PROFILE_EDIT_EVENT, onEdit);
    // the button was pressed before this form woke up
    if (takeProfileEdit()) onEdit();
    return () => window.removeEventListener(PROFILE_EDIT_EVENT, onEdit);
  }, [formId]);
}
