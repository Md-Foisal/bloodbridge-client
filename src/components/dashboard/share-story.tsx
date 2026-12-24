"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Loader2, PenLine } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, endpoints, errorMessage } from "@/lib/api";
import { QUOTE_MAX, QUOTE_MIN, quoteError, STORY_ROLE_LABEL, STORY_STATUS_LABEL, type MyStoryState, type StoryRole } from "@/lib/stories";
import { cn } from "@/lib/utils";

const ROLE_HINT: Record<StoryRole, string> = {
  donor: "About giving blood",
  family: "About the request you posted",
  volunteer: "About helping requests along",
};

// "Share your story" on the dashboard home, for people who have given, been helped or helped out.
// an admin reads it before it can show on the home page
export default function ShareStory() {
  const q = useQuery({
    queryKey: ["stories", "me"],
    queryFn: async () => (await endpoints.myStory()).data,
    retry: (n, err) => !(err instanceof ApiError && err.status < 500) && n < 2,
  });
  const [open, setOpen] = useState(false);
  if (!q.data) return null;
  const { story, eligible } = q.data;
  if (!eligible && !story) return null;

  return (
    <section aria-labelledby="share-story-title" className="mt-10 rounded-xl border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <h2 id="share-story-title" className="heading-card">
            {story ? "Your story" : "Share your story"}
          </h2>
          {story ? (
            <>
              <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <Badge variant={story.status === "published" ? "default" : "outline"} className="font-normal">
                  {STORY_STATUS_LABEL[story.status]}
                </Badge>
                {STORY_ROLE_LABEL[story.role]}
              </p>
              <blockquote className="mt-3 border-l-2 pl-4 leading-relaxed text-pretty">{story.quote}</blockquote>
              <p className="mt-2 text-sm text-muted-foreground">
                {story.status === "published"
                  ? "It can show on the home page. Editing it sends it back for review."
                  : story.status === "hidden"
                    ? "An admin has taken it off the home page. You can edit it and send it again."
                    : "An admin will read it before it shows on the home page."}
              </p>
            </>
          ) : (
            <p className="mt-1.5 leading-normal text-muted-foreground">
              A few lines about how it went can help someone else decide to give or to ask. An admin reads it before it shows on the home page.
            </p>
          )}
        </div>
        {eligible && (
          <Button variant={story ? "outline" : "default"} onClick={() => setOpen(true)}>
            <PenLine /> {story ? "Edit story" : "Write your story"}
          </Button>
        )}
      </div>
      {open && <StoryDialog state={q.data} onClose={() => setOpen(false)} />}
    </section>
  );
}

function StoryDialog({ state, onClose }: { state: MyStoryState; onClose: () => void }) {
  const qc = useQueryClient();
  const roles = state.roles.length ? state.roles : (["donor"] as StoryRole[]);
  const [role, setRole] = useState<StoryRole>(state.story && roles.includes(state.story.role) ? state.story.role : roles[0]);
  const [quote, setQuote] = useState(state.story?.quote ?? "");
  const [touched, setTouched] = useState(false);
  const error = quoteError(quote);
  const save = useMutation({
    mutationFn: () => endpoints.saveStory({ role, quote: quote.trim(), requestId: role === "family" ? state.requestId : undefined }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["stories"] });
      toast.success("Thanks. Your story is waiting for review");
      onClose();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
  const n = quote.trim().length;

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{state.story ? "Edit your story" : "Share your story"}</DialogTitle>
          <DialogDescription>Your name, photo and blood group show with it. Your email and phone never do.</DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            setTouched(true);
            if (!error) save.mutate();
          }}
        >
          {roles.length > 1 && (
            <fieldset className="grid gap-2">
              <legend className="mb-2 text-sm font-semibold">You are writing as</legend>
              {roles.map((r) => (
                <label key={r} className="flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 has-checked:border-foreground">
                  <input type="radio" name="story-role" value={r} checked={role === r} onChange={() => setRole(r)} className="accent-foreground" />
                  <span className="text-[0.9375rem]">
                    {STORY_ROLE_LABEL[r]} <span className="text-muted-foreground">· {ROLE_HINT[r]}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          )}
          <div className="grid gap-2">
            <Label htmlFor="story-quote">Your story</Label>
            <Textarea
              id="story-quote"
              rows={5}
              maxLength={QUOTE_MAX + 40}
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              onBlur={() => setTouched(true)}
              aria-invalid={(touched && Boolean(error)) || undefined}
              aria-describedby="story-quote-help"
              placeholder={role === "family" ? "What happened after you posted the request?" : role === "volunteer" ? "What does your part look like?" : "What was it like to give?"}
            />
            <p id="story-quote-help" className="flex justify-between gap-3 text-xs">
              <span className={cn(touched && error ? "text-destructive" : "text-muted-foreground")}>{touched && error ? error : `${QUOTE_MIN} to ${QUOTE_MAX} characters`}</span>
              <span className={cn("tabular-nums", n > QUOTE_MAX ? "text-destructive" : "text-muted-foreground")}>
                {n}/{QUOTE_MAX}
              </span>
            </p>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={save.isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending && <Loader2 className="animate-spin" />} Send for review
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
