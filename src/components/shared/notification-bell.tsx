"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { differenceInMinutes, format, isToday, isYesterday } from "date-fns";
import { Ban, Bell, CalendarClock, CircleCheck, CircleX, Heart, HeartHandshake, ShieldCheck, UserMinus, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { LogoMark } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { endpoints, errorMessage } from "@/lib/api";
import type { AppNotification, NotificationType } from "@/lib/types";
import { cn } from "@/lib/utils";

// one icon and one quiet colour per kind of news
const kinds: Record<NotificationType, { icon: LucideIcon; tone: string }> = {
  donation_offer: { icon: HeartHandshake, tone: "bg-info/14 text-info" },
  request_done: { icon: CircleCheck, tone: "bg-success/14 text-success" },
  request_canceled: { icon: CircleX, tone: "bg-muted text-muted-foreground" },
  role_changed: { icon: ShieldCheck, tone: "bg-info/14 text-info" },
  account_blocked: { icon: Ban, tone: "bg-destructive/14 text-destructive" },
  account_unblocked: { icon: ShieldCheck, tone: "bg-success/14 text-success" },
  donor_withdrew: { icon: UserMinus, tone: "bg-warn/14 text-warn" },
  donor_released: { icon: UserMinus, tone: "bg-muted text-muted-foreground" },
  request_changed: { icon: CalendarClock, tone: "bg-warn/14 text-warn" },
  thank_you: { icon: Heart, tone: "bg-success/14 text-success" },
};
const fallback = { icon: Bell, tone: "bg-muted text-muted-foreground" };

type List = { data: AppNotification[]; meta: { unread: number } };
const KEY = ["notifications"];

// "Just now", "12 min ago", "3 h ago", "Yesterday, 8:10 PM", "20 Dec"
function ago(value: string) {
  const at = new Date(value);
  if (Number.isNaN(at.getTime())) return "";
  const mins = differenceInMinutes(new Date(), at);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  if (isToday(at)) return `${Math.floor(mins / 60)} h ago`;
  if (isYesterday(at)) return `Yesterday, ${format(at, "h:mm a")}`;
  return format(at, at.getFullYear() === new Date().getFullYear() ? "d MMM" : "d MMM yyyy");
}

export default function NotificationBell({ className, align = "end" }: { className?: string; align?: "start" | "center" | "end" }) {
  const qc = useQueryClient();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const query = useQuery({
    queryKey: KEY,
    queryFn: () => endpoints.notifications(20),
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });
  const items = query.data?.data ?? [];
  const unread = query.data?.meta.unread ?? 0;

  const markOne = useMutation({
    mutationFn: (id: string) => endpoints.readNotification(id),
    onMutate: async (id) => {
      // the dot goes away at once, the server catches up behind it
      await qc.cancelQueries({ queryKey: KEY });
      const before = qc.getQueryData<List>(KEY);
      qc.setQueryData<List>(KEY, (old) =>
        old
          ? {
              data: old.data.map((n) => (n._id === id ? { ...n, read: true } : n)),
              meta: { unread: Math.max(0, old.meta.unread - (old.data.some((n) => n._id === id && !n.read) ? 1 : 0)) },
            }
          : old,
      );
      return { before };
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.before) qc.setQueryData(KEY, ctx.before);
      toast.error("Couldn't update the notification");
    },
    onSettled: () => qc.invalidateQueries({ queryKey: KEY }),
  });

  const markAll = useMutation({
    mutationFn: () => endpoints.readAllNotifications(),
    onSuccess: () => {
      qc.setQueryData<List>(KEY, (old) => (old ? { data: old.data.map((n) => ({ ...n, read: true })), meta: { unread: 0 } } : old));
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  function openItem(n: AppNotification) {
    if (!n.read) markOne.mutate(n._id);
    setOpen(false);
    if (n.link) router.push(n.link);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn("relative", className)}
          aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        >
          <Bell className="size-5" />
          {unread > 0 && <span aria-hidden className="absolute top-2 right-2 size-2 rounded-full bg-primary ring-2 ring-background" />}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align={align}
        sideOffset={8}
        collisionPadding={12}
        className="w-[380px] max-w-[calc(100vw-24px)] gap-0 overflow-hidden rounded-xl border p-0 text-base shadow-lg ring-0"
      >
        <div className="flex items-center justify-between gap-3 border-b py-2.5 pr-2 pl-4">
          <p className="flex items-baseline gap-2">
            <span className="font-semibold">Notifications</span>
            {unread > 0 && <span className="text-sm text-muted-foreground tabular-nums">{unread} new</span>}
          </p>
          <Button variant="ghost" size="sm" disabled={!unread || markAll.isPending} onClick={() => markAll.mutate()}>
            Mark all read
          </Button>
        </div>
        {query.isPending ? (
          <div aria-busy="true" aria-label="Loading notifications" className="divide-y">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex gap-3 px-4 py-3.5">
                <Skeleton className="size-[34px] shrink-0 rounded-full" />
                <div className="flex-1 space-y-2 py-0.5">
                  <Skeleton className="h-4 w-2/5" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3.5 w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : query.isError ? (
          <div className="flex flex-col items-center gap-2 px-6 py-8 text-center">
            <p className="text-sm text-muted-foreground">Notifications couldn&apos;t be loaded.</p>
            <Button variant="ghost" size="sm" onClick={() => query.refetch()}>
              Try again
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-9 text-center">
            <LogoMark className="size-11 [&_circle]:fill-dot" />
            <p className="mt-2.5 font-semibold">No notifications yet</p>
            <p className="mt-1 text-sm text-muted-foreground">You&apos;ll see it here when someone takes your request or its status changes.</p>
          </div>
        ) : (
          <ul className="max-h-[420px] divide-y overflow-y-auto">
            {items.map((n) => {
              const kind = kinds[n.type] ?? fallback;
              return (
                <li key={n._id}>
                  <button
                    type="button"
                    onClick={() => openItem(n)}
                    className={cn(
                      "flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                      !n.read && "bg-muted/55",
                    )}
                  >
                    <span aria-hidden className={cn("flex size-[34px] shrink-0 items-center justify-center rounded-full", kind.tone)}>
                      <kind.icon className="size-[18px]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[0.9375rem] leading-snug font-semibold">{n.title}</span>
                      <span className="mt-0.5 line-clamp-2 text-sm leading-snug text-muted-foreground">{n.body}</span>
                      <span className="mt-1 block text-[0.8125rem] text-muted-foreground tabular-nums">{ago(n.createdAt)}</span>
                    </span>
                    {!n.read && (
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary">
                        <span className="sr-only">Unread</span>
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
