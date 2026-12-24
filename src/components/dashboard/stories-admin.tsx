"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2, EyeOff, Trash2 } from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/shared/confirm-dialog";
import EmptyState from "@/components/shared/empty-state";
import ErrorState from "@/components/shared/error-state";
import PaginationBar from "@/components/shared/pagination-bar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { endpoints, errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { STORY_ROLE_LABEL, storyActions, storyInitials, type AdminStory, type StoryActionKey, type StoryStatus } from "@/lib/stories";
import { cn } from "@/lib/utils";
import PageHeader from "./page-header";
import RowCard, { RowCardList } from "./row-cards";
import RowMenu from "./row-menu";
import { ListSkeleton } from "./skeletons";

const PAGE_SIZE = 10;
const TABS: { value: StoryStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "published", label: "Published" },
  { value: "hidden", label: "Hidden" },
];
const EMPTY: Record<StoryStatus, string> = {
  pending: "Nothing waiting. New stories from users show up here first.",
  published: "No published stories yet. Publish one from Pending and it shows on the home page.",
  hidden: "No hidden stories.",
};
const ICON = { publish: CheckCircle2, hide: EyeOff, delete: Trash2 };

// the admin reads what people wrote and decides what the home page shows
export default function StoriesAdmin() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<StoryStatus>("pending");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<AdminStory | null>(null);

  const query = useQuery({
    queryKey: ["stories", "admin", tab, page],
    queryFn: () => endpoints.adminStories({ status: tab, page, limit: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const counts = query.data?.meta.counts;

  const change = useMutation({
    mutationFn: ({ s, key }: { s: AdminStory; key: StoryActionKey }) =>
      key === "delete" ? endpoints.deleteStory(s.id) : endpoints.setStoryStatus(s.id, key === "publish" ? "published" : "hidden"),
    onSuccess: (_d, { s, key }) => {
      toast.success(key === "delete" ? `${s.user.name}'s story is deleted` : key === "publish" ? `${s.user.name}'s story is on the home page` : `${s.user.name}'s story is hidden`);
      qc.invalidateQueries({ queryKey: ["stories"] });
      setToDelete(null);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const act = (s: AdminStory, key: StoryActionKey) => (key === "delete" ? setToDelete(s) : change.mutate({ s, key }));
  const busy = (s: AdminStory) => change.isPending && change.variables?.s.id === s.id;
  const rows = query.data?.data ?? [];

  return (
    <>
      <PageHeader title="Stories" description="Stories people sent about giving, getting help or volunteering. Published ones show on the home page, newest per role." />
      <div className="overflow-hidden rounded-xl border bg-card">
        <div role="tablist" aria-label="Story status" className="flex gap-1 border-b px-3 pt-2 sm:px-4">
          {TABS.map((t) => {
            const on = t.value === tab;
            const n = counts?.[t.value];
            return (
              <button
                key={t.value}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => {
                  setTab(t.value);
                  setPage(1);
                }}
                className={cn(
                  "relative -mb-px inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                  on ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {t.label}
                {typeof n === "number" && <span className="rounded-full bg-muted px-1.5 text-xs font-medium tabular-nums">{n}</span>}
              </button>
            );
          })}
        </div>

        {query.isPending ? (
          <ListSkeleton rows={4} cols={5} avatar />
        ) : query.isError ? (
          <div className="p-4">
            <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
          </div>
        ) : rows.length === 0 ? (
          <EmptyState className="rounded-none border-0" title={`No ${tab} stories`} description={EMPTY[tab]} />
        ) : (
          <div className={query.isPlaceholderData ? "opacity-60 transition-opacity" : undefined}>
            <RowCardList label="Stories">
              {rows.map((s) => (
                <RowCard
                  key={s.id}
                  leading={<Face s={s} />}
                  title={<span className="truncate">{s.user.name}</span>}
                  subtitle={formatDate(s.updatedAt ?? s.createdAt)}
                  chips={<Badge variant="outline" className="font-normal">{STORY_ROLE_LABEL[s.role]}</Badge>}
                  note={<span className="line-clamp-4 text-foreground">{s.quote}</span>}
                  menu={<RowMenu label={`Actions for ${s.user.name}'s story`} actions={storyActions(s.status)} onAction={(key) => act(s, key as StoryActionKey)} />}
                />
              ))}
            </RowCardList>
            <div className="hidden overflow-x-auto md:block">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead>Person</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Story</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Face s={s} />
                          <span className="max-w-36 truncate font-medium" title={s.user.name}>
                            {s.user.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-normal">
                          {STORY_ROLE_LABEL[s.role]}
                        </Badge>
                      </TableCell>
                      <TableCell className="min-w-64 whitespace-normal">
                        <p className="line-clamp-3 max-w-xl text-[0.9375rem] leading-snug">{s.quote}</p>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground tabular-nums">{formatDate(s.updatedAt ?? s.createdAt)}</TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-0.5">
                          {storyActions(s.status).map((a) => {
                            const Icon = ICON[a.key];
                            return (
                              <Tooltip key={a.key}>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    aria-label={`${a.label} ${s.user.name}'s story`}
                                    disabled={busy(s)}
                                    onClick={() => act(s, a.key)}
                                    className={cn(
                                      "text-muted-foreground hover:text-foreground",
                                      a.destructive && "hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20",
                                    )}
                                  >
                                    <Icon />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>{a.label}</TooltipContent>
                              </Tooltip>
                            );
                          })}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
        <PaginationBar meta={query.data?.meta} onPage={setPage} className="border-t px-4 py-3" />
      </div>

      {toDelete && (
        <ConfirmDialog
          open
          onOpenChange={(o) => !o && setToDelete(null)}
          title={`Delete ${toDelete.user.name}'s story?`}
          description="It will be removed for good. They can write a new one later."
          confirmLabel="Delete"
          destructive
          loading={change.isPending}
          onConfirm={() => change.mutate({ s: toDelete, key: "delete" })}
        />
      )}
    </>
  );
}

function Face({ s }: { s: AdminStory }) {
  return (
    <Avatar className="size-10">
      <AvatarImage src={s.user.image ?? undefined} alt="" className="object-cover" />
      <AvatarFallback>{storyInitials(s.user.name)}</AvatarFallback>
    </Avatar>
  );
}
