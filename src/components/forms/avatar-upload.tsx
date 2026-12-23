"use client";

import { ImagePlus, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { uploadImage } from "@/lib/upload";

interface Props {
  value: string;
  onChange: (url: string) => void;
  disabled?: boolean;
  onUploadingChange?: (uploading: boolean) => void;
}

// uploads right after picking, the form only keeps the imgbb url
export default function AvatarUpload({ value, onChange, disabled, onUploadingChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function pick(file?: File) {
    if (!file) return;
    setUploading(true);
    onUploadingChange?.(true);
    try {
      const url = await uploadImage(file);
      // the new photo shows in the circle, no toast
      onChange(url);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't upload the photo. Try a smaller image");
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex items-center gap-4">
      <Avatar className="size-16">
        <AvatarImage src={value || undefined} alt="Avatar preview" className="object-cover" />
        <AvatarFallback>
          <ImagePlus className="size-5 text-muted-foreground" />
        </AvatarFallback>
      </Avatar>
      <div className="grid justify-items-start gap-1.5">
        <Button type="button" variant="outline" size="sm" disabled={disabled || uploading} onClick={() => input.current?.click()}>
          {uploading && <Loader2 className="animate-spin" />}
          {value ? "Change photo" : "Upload photo"}
        </Button>
        <p className="text-sm text-muted-foreground">JPG or PNG, up to 4 MB</p>
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  );
}
