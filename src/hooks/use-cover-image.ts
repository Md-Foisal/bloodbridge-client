"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { endpoints, errorMessage } from "@/lib/api";
import type { Me } from "@/lib/types";
import { uploadImage } from "@/lib/upload";

// the profile cover photo: pick a file, show it at once, upload to imgbb, save on the user.
// remove() goes back to the default banner. both undo themselves if the server says no
export function useCoverImage(me: Pick<Me, "coverImage">) {
  const qc = useQueryClient();
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const previewRef = useRef<string | null>(null);

  // free the local preview when the hook goes away
  useEffect(() => () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
  }, []);

  function showPreview(url: string | null) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = url;
    setPreview(url);
  }

  const save = useMutation({
    mutationFn: (coverImage: string | null) => endpoints.updateMe({ coverImage }),
    onMutate: async (coverImage) => {
      await qc.cancelQueries({ queryKey: ["me"], exact: true });
      const before = qc.getQueryData<Me>(["me"]);
      if (before) qc.setQueryData<Me>(["me"], { ...before, coverImage });
      return { before };
    },
    onError: (err, _v, ctx) => {
      if (ctx?.before) qc.setQueryData(["me"], ctx.before);
      toast.error(errorMessage(err));
    },
    onSuccess: (res, coverImage) => {
      qc.setQueryData(["me"], res.data);
      toast.success(coverImage ? "Cover photo updated" : "Cover photo removed");
    },
    onSettled: () => showPreview(null),
  });

  async function upload(file: File) {
    showPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const url = await uploadImage(file);
      await save.mutateAsync(url).catch(() => undefined);
    } catch (err) {
      showPreview(null);
      toast.error(errorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  // opens the file picker; no input element needed in the page
  function choose() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/png,image/jpeg,image/webp";
    input.onchange = () => {
      const file = input.files?.[0];
      if (file) void upload(file);
    };
    input.click();
  }

  function remove() {
    showPreview(null);
    save.mutate(null);
  }

  return {
    // what the banner should show right now: the local preview while uploading, else the saved photo
    cover: preview ?? me.coverImage ?? null,
    hasCover: Boolean(preview ?? me.coverImage),
    busy: uploading || save.isPending,
    uploading,
    choose,
    upload,
    remove,
  };
}
