"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import { Bell, BellOff, CircleCheck, CircleX, HeartHandshake, Lock, LockOpen, UserCog, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { endpoints, errorMessage } from "@/lib/api";
import type { AppNotification, NotificationType } from "@/lib/types";
import { cn } from "@/lib/utils";

const icons: Record<NotificationType, LucideIcon> = {
  donation_offer: HeartHandshake,
  request_done: CircleCheck,
  request_canceled: CircleX,
  role_changed: UserCog,
  account_blocked: Lock,
  account_unblocked: LockOpen,
};

type List = { data: AppNotification[]; meta: { unread: number } };
const KEY = ["notifications"];

function ago(value: string) {
  try {
    return `${formatDistanceToNowStrict(new Date(value))} ago`;
  } catch {
    return "";
  }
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
    onMutate: (id) => {
      // the dot goes away at once, the server catches up behind it
      qc.setQueryData<List>(KEY, (old) =>
        old
          ? {
              data: old.data.map((n) => (n._id === id ? { ...n, read: true } : n)),
              meta: { unread: Math.max(0, old.meta.unread - (old.data.some((n) => n._id === id && !n.read) ? 1 : 0)) },
            }
          : old,
      );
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
          variant="outline"
          size="icon"
          className={cn("relative", className)}
          aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        >
          <Bell className="size-[18px]" />
          {unread > 0 && (
            <span
              aria-hidden
              className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[0.6875rem] leading-none font-semibold text-primary-foreground ring-2 ring-background"
            >
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align={align} className="w-[min(22rem,calc(100vw-2rem))] gap-0 p-0">
        <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
          <p className="font-semibold">Notifications</p>
          <Button variant="ghost" size="sm" className="-mr-2 h-7" disabled={!unread || markAll.isPending} onClick={() => markAll.mutate()}>
            Mark all read
          </Button>
        </div>
        {query.isPending ? (
          <div className="space-y-3 p-4">
            <Skeleton className="h-12 rounded-lg" />
            <Skeleton className="h-12 rounded-lg" />
          </div>
        ) : query.isError ? (
          <div className="space-y-2 p-6 text-center">
            <p className="text-muted-foreground">Couldn&apos;t load notifications.</p>
            <Button variant="outline" size="sm" onClick={() => query.refetch()}>
              Try again
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <div className="flex size-10 items-center justify-center rounded-full border text-muted-foreground">
              <BellOff className="size-4" aria-hidden />
            </div>
            <p className="font-medium">You&apos;re all caught up</p>
            <p className="text-sm text-muted-foreground">News about your requests and your account shows up here.</p>
          </div>
        ) : (
          <ul className="max-h-96 overflow-y-auto py-1">
            {items.map((n) => {
              const Icon = icons[n.type] ?? Bell;
              return (
                <li key={n._id}>
                  <button
                    type="button"
                    onClick={() => openItem(n)}
                    className="flex w-full gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                  >
                    <span aria-hidden className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border text-muted-foreground">
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn("block truncate", !n.read && "font-semibold")}>{n.title}</span>
                      <span className="mt-0.5 line-clamp-2 block text-sm text-muted-foreground">{n.body}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">{ago(n.createdAt)}</span>
                    </span>
                    {!n.read && (
                      <span className="mt-2 size-2 shrink-0 rounded-full bg-primary">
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
