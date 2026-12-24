"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, ExternalLink, Mail, RotateCcw } from "lucide-react";
import RangeSwitch from "@/components/home/stats/range-switch";
import EmptyState from "@/components/shared/empty-state";
import ErrorState from "@/components/shared/error-state";
import PaginationBar from "@/components/shared/pagination-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMessageCounts } from "@/hooks/use-header-counts";
import { useMessages, useSetMessageStatus } from "@/hooks/use-messages";
import { messageChips } from "@/lib/header-chips";
import { shortAgo } from "@/lib/activity";
import { errorMessage } from "@/lib/api";
import {
  type ContactMessage,
  inboxEmpty,
  MESSAGE_FILTERS,
  type MessageFilter,
  preview,
  replyHref,
  sentAt,
  statusOf,
  INBOX_TOPIC_LABEL,
  topicOf,
} from "@/lib/messages";
import { cn } from "@/lib/utils";
import PageHeader from "./page-header";
import { CardRowsSkeleton } from "./skeletons";

// one list for every width: a row on a wide screen, a card on a phone. a click opens the whole message
export default function MessagesInbox({ title }: { title: string }) {
  const [filter, setFilter] = useState<MessageFilter>("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string | null>(null);
  const query = useMessages(filter, page);
  const rows = query.data?.data ?? [];
  const counts = useMessageCounts();
  const pick = (v: MessageFilter) => {
    setFilter(v);
    setPage(1);
    setOpen(null);
  };

  return (
    <>
      <PageHeader
        title={title}
        chips={messageChips(counts.data, filter)}
        chipsLabel="Filter messages"
        onChip={(v) => pick(v as MessageFilter)}
        action={
          <Button variant="outline" aria-pressed={filter === "new"} onClick={() => pick(filter === "new" ? "" : "new")}>
            {filter === "new" ? "Show all" : "Show new only"}
          </Button>
        }
      />
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-3 sm:px-4">
          <RangeSwitch label="Show messages" value={filter} options={[...MESSAGE_FILTERS]} onChange={pick} />
        </div>

        {query.isPending ? (
          <CardRowsSkeleton rows={4} />
        ) : query.isError ? (
          <div className="p-4">
            <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
          </div>
        ) : rows.length ? (
          <ul className={cn("divide-y", query.isPlaceholderData && "opacity-60")} aria-label="Messages">
            {rows.map((m) => (
              <MessageRow key={m._id} m={m} open={open === m._id} onToggle={() => setOpen(open === m._id ? null : m._id)} />
            ))}
          </ul>
        ) : (
          <EmptyState className="rounded-none border-0" icon={<Mail aria-hidden />} {...inboxEmpty(filter)} />
        )}

        <PaginationBar
          meta={query.data?.meta}
          onPage={(p) => {
            setPage(p);
            setOpen(null);
          }}
          className="border-t px-4 py-3"
        />
      </div>
    </>
  );
}

function MessageRow({ m, open, onToggle }: { m: ContactMessage; open: boolean; onToggle: () => void }) {
  const status = statusOf(m);
  const setStatus = useSetMessageStatus();
  const panel = `message-${m._id}`;
  const isNew = status === "new";

  return (
    <li data-message={m._id} data-status={status} className={cn("px-4 py-3.5 sm:px-5", open && "bg-muted/40")}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panel}
        className="flex w-full min-w-0 items-start gap-3 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span aria-hidden className={cn("mt-2 size-2 shrink-0 rounded-full", isNew ? "bg-foreground" : "bg-transparent")} />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className={cn("truncate", isNew ? "font-semibold" : "font-medium")}>{m.name}</span>
            <span className="min-w-0 truncate text-sm text-muted-foreground">{m.email}</span>
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="font-normal">
              {INBOX_TOPIC_LABEL[topicOf(m)]}
            </Badge>
            {!isNew && <span className="text-xs text-muted-foreground">Handled</span>}
            {isNew && <span className="sr-only">New</span>}
          </span>
          {!open && <span className="mt-1.5 block text-sm break-words text-muted-foreground">{preview(m.message)}</span>}
        </span>
        <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground tabular-nums">
          <time dateTime={m.createdAt} title={sentAt(m.createdAt)}>
            {shortAgo(m.createdAt)}
          </time>
          <ChevronDown aria-hidden className={cn("size-4 transition-transform motion-reduce:transition-none", open && "rotate-180")} />
        </span>
      </button>

      {open && (
        <div id={panel} className="mt-3 pl-5">
          <p className="text-[0.9375rem] leading-relaxed break-words whitespace-pre-line">{m.message}</p>
          <p className="mt-2 text-xs text-muted-foreground">Sent {sentAt(m.createdAt)}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {m.requestId && (
              <Button asChild size="sm" variant="outline">
                <Link href={`/donation-requests/${m.requestId}`}>
                  <ExternalLink aria-hidden /> View request
                </Link>
              </Button>
            )}
            <Button asChild size="sm">
              <a href={replyHref(m)}>
                <Mail aria-hidden /> Reply by email
              </a>
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={setStatus.isPending}
              onClick={() => setStatus.mutate({ id: m._id, status: isNew ? "handled" : "new" })}
            >
              {isNew ? <Check aria-hidden /> : <RotateCcw aria-hidden />}
              {isNew ? "Mark as handled" : "Mark as new"}
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}
