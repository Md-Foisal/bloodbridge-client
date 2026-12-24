"use client";

import { useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, Loader2, MessageCircle, Share2 } from "lucide-react";
import { toast } from "sonner";
import XLogo, { FacebookIcon } from "@/components/layout/x-logo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { shareText, shareUrl } from "@/lib/share";
import { SITE_NAME } from "@/lib/site";
import type { DonationRequest } from "@/lib/types";

export default function ShareRequest({ request }: { request: DonationRequest }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [canShare, setCanShare] = useState(false);

  // the public card's words: group, hospital, district and date, no names
  const text = shareText(request);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) return;
    // the public card page: it opens without a login and shows a preview in chat apps
    const link = shareUrl(window.location.origin, request._id);
    setUrl(link);
    setCanShare(typeof navigator.share === "function");
    QRCode.toDataURL(link, { width: 320, margin: 1 }).then(setQr, () => setQr(""));
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy, please select the link and copy it");
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({ title: "Blood donor needed", text, url });
    } catch {
      // closed the share sheet, nothing to do
    }
  }

  async function poster() {
    setBusy(true);
    try {
      const { drawPoster } = await import("@/lib/poster");
      const blob = await drawPoster(request, url);
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const group = request.bloodGroup.toLowerCase().replace(/[+-]$/, (m) => (m === "+" ? "-pos" : "-neg"));
      a.download = `${slug(SITE_NAME)}-${group}-${slug(request.recipientDistrict)}.png`;
      a.click();
      URL.revokeObjectURL(href);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't make the poster");
    } finally {
      setBusy(false);
    }
  }

  const enc = encodeURIComponent;
  const links = [
    { label: "WhatsApp", icon: <MessageCircle />, href: `https://wa.me/?text=${enc(`${text} ${url}`)}` },
    { label: "Facebook", icon: <FacebookIcon className="size-4" />, href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { label: "X", icon: <XLogo className="size-4" />, href: `https://x.com/intent/post?text=${enc(text)}&url=${enc(url)}` },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Share2 /> Share
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share this request</DialogTitle>
          <DialogDescription>People who open the link sign in first, then land right on this request.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-5">
          <div className="flex items-center gap-4">
            <div className="flex size-32 shrink-0 items-center justify-center rounded-lg border bg-white p-2">
              {qr ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qr} alt="QR code for the request link" className="size-full" />
              ) : (
                <Loader2 className="size-5 animate-spin text-muted-foreground" aria-hidden />
              )}
            </div>
            <p className="text-sm text-muted-foreground">Scan with a phone camera, or download the poster to print it or post it in a group.</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="share-link">Link</Label>
            <div className="flex gap-2">
              <Input id="share-link" value={url} readOnly onFocus={(e) => e.target.select()} />
              <Button type="button" variant="outline" size="icon" onClick={copy} aria-label="Copy link">
                {copied ? <Check /> : <Copy />}
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {links.map((l) => (
              <Button key={l.label} asChild variant="outline" size="sm">
                <a href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.icon} {l.label}
                </a>
              </Button>
            ))}
            {canShare && (
              <Button type="button" variant="outline" size="sm" onClick={nativeShare}>
                <Share2 /> More
              </Button>
            )}
          </div>

          <Button type="button" onClick={poster} disabled={busy || !url}>
            {busy ? <Loader2 className="animate-spin" /> : <Download />} Download poster
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
