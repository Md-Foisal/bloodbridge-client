"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Ban, CheckCircle2, HandHeart, MoreVertical, Search, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/shared/confirm-dialog";
import EmptyState from "@/components/shared/empty-state";
import ErrorState from "@/components/shared/error-state";
import PaginationBar from "@/components/shared/pagination-bar";
import { BloodBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { endpoints, errorMessage } from "@/lib/api";
import { PAGE_SIZE, type Role, type UserStatus } from "@/lib/constants";
import { initials } from "@/lib/format";
import type { Me } from "@/lib/types";
import { cn } from "@/lib/utils";
import { userRowCard } from "@/lib/row-cards";
import { useUserCounts } from "@/hooks/use-header-counts";
import { userChips } from "@/lib/header-chips";
import PageHeader from "./page-header";
import RowCard, { RowCardList } from "./row-cards";
import RowMenu from "./row-menu";
import { ListSkeleton } from "./skeletons";
import StatusFilter from "./status-filter";
import { useDashboardUser } from "./user-context";

const statusOptions = [
  { value: "active", label: "Active" },
  { value: "blocked", label: "Blocked" },
] as const;

const roleOptions = [
  { value: "donor", label: "Donor" },
  { value: "volunteer", label: "Volunteer" },
  { value: "admin", label: "Admin" },
] as const;

export type Pending = { user: Me; kind: "status"; value: UserStatus } | { user: Me; kind: "role"; value: Role };

// the page header lives here too, so its count chips share the filters with the table
export default function UsersTable({ title }: { title: string }) {
  const me = useDashboardUser();
  const qc = useQueryClient();
  const [status, setStatus] = useState("");
  const [role, setRole] = useState("");
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<Pending | null>(null);

  const query = useQuery({
    queryKey: ["users", status, role, term, page],
    queryFn: () => endpoints.users({ status, role, search: term, page, limit: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });

  const change = useMutation({
    mutationFn: (p: Pending) => (p.kind === "status" ? endpoints.setUserStatus(p.user.id, p.value) : endpoints.setUserRole(p.user.id, p.value)),
    onSuccess: (_d, p) => {
      toast.success(
        p.kind === "status"
          ? p.value === "active"
            ? `${p.user.name} is unblocked`
            : `${p.user.name} is now ${p.value}`
          : `${p.user.name} is now ${p.value === "admin" ? "an admin" : `a ${p.value}`}`,
      );
      qc.invalidateQueries({ queryKey: ["users"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
      setPending(null);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const rows = query.data?.data ?? [];
  const counts = useUserCounts();

  const confirmText = (p: Pending) => {
    if (p.kind === "status") {
      return p.value === "blocked"
        ? { title: `Block ${p.user.name}?`, desc: "They won't be able to create donation requests until you unblock them.", label: "Block" }
        : { title: `Unblock ${p.user.name}?`, desc: "They will be able to create donation requests again.", label: "Unblock" };
    }
    return p.value === "admin"
      ? { title: `Make ${p.user.name} an admin?`, desc: "Admins can manage every user and every request.", label: "Make admin" }
      : { title: `Make ${p.user.name} a volunteer?`, desc: "Volunteers can see all requests and update their status.", label: "Make volunteer" };
  };

  return (
    <>
      <PageHeader
        title={title}
        chips={userChips(counts, { status, role })}
        chipsLabel="Filter users"
        onChip={(v) => {
          setStatus(v === "status:blocked" ? "blocked" : "");
          setRole(v === "role:volunteer" ? "volunteer" : "");
          setPage(1);
        }}
      />
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="flex flex-col gap-2.5 border-b p-3 sm:flex-row sm:flex-wrap sm:items-center sm:px-4">
          <form
            className="relative w-full sm:w-72"
            onSubmit={(e) => {
              e.preventDefault();
              setTerm(search.trim());
              setPage(1);
            }}
          >
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email" aria-label="Search users" className="pl-9" />
          </form>
          <StatusFilter
            value={status}
            options={statusOptions}
            onChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
          />
          <StatusFilter
            label="Filter by role"
            allLabel="All roles"
            value={role}
            options={roleOptions}
            onChange={(v) => {
              setRole(v);
              setPage(1);
            }}
          />
          {query.data && (
            <p className="px-1 text-sm text-muted-foreground tabular-nums sm:ml-auto" aria-live="polite">
              <span className="font-semibold text-foreground">{query.data.meta.total.toLocaleString()}</span> {query.data.meta.total === 1 ? "user" : "users"}
            </p>
          )}
        </div>

        {query.isPending ? (
          <ListSkeleton rows={6} cols={6} avatar />
        ) : query.isError ? (
          <div className="p-4">
            <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
          </div>
        ) : rows.length === 0 ? (
          <EmptyState className="rounded-none border-0" title="No users found" description="Try another filter or search." />
        ) : (
          <div className={query.isPlaceholderData ? "opacity-60 transition-opacity" : undefined}>
            <UsersView rows={rows} meId={me.id} onAction={setPending} />
          </div>
        )}
        <PaginationBar meta={query.data?.meta} onPage={setPage} className="border-t px-4 py-3" />

        {pending && (
          <ConfirmDialog
            open
            onOpenChange={(open) => !open && setPending(null)}
            title={confirmText(pending).title}
            description={confirmText(pending).desc}
            confirmLabel={confirmText(pending).label}
            destructive={pending.kind === "status" && pending.value === "blocked"}
            loading={change.isPending}
            onConfirm={() => change.mutate(pending)}
          />
        )}
      </div>
    </>
  );
}

function RoleLabel({ role }: { role: Role }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium capitalize">
      {role === "admin" ? (
        <ShieldCheck className="size-3.5 text-muted-foreground" aria-hidden />
      ) : role === "volunteer" ? (
        <HandHeart className="size-3.5 text-muted-foreground" aria-hidden />
      ) : (
        <UserRound className="size-3.5 text-muted-foreground" aria-hidden />
      )}
      {role}
    </span>
  );
}

function UserStatusBadge({ status }: { status: UserStatus }) {
  return (
    <Badge variant="secondary" className={cn("gap-1.5 border-0 capitalize", status === "active" ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive")}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {status}
    </Badge>
  );
}

// block / unblock and the role changes
function UserMenu({ user, self, onAction }: { user: Me; self: boolean; onAction: (p: Pending) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${user.name}`} disabled={self} className="text-muted-foreground hover:text-foreground">
          <MoreVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>Manage user</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {user.status === "active" ? (
          <DropdownMenuItem variant="destructive" onSelect={() => onAction({ user, kind: "status", value: "blocked" })}>
            <Ban /> Block
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem onSelect={() => onAction({ user, kind: "status", value: "active" })}>
            <CheckCircle2 /> Unblock
          </DropdownMenuItem>
        )}
        {user.role === "donor" && (
          <DropdownMenuItem onSelect={() => onAction({ user, kind: "role", value: "volunteer" })}>
            <HandHeart /> Make volunteer
          </DropdownMenuItem>
        )}
        {user.role !== "admin" && (
          <DropdownMenuItem onSelect={() => onAction({ user, kind: "role", value: "admin" })}>
            <ShieldCheck /> Make admin
          </DropdownMenuItem>
        )}
        {user.role === "admin" && (
          <DropdownMenuItem disabled>
            <UserRound /> Already an admin
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// the rows the page shows: a table from md up, one card per user on phones
export function UsersView({ rows, meId, onAction }: { rows: Me[]; meId: string; onAction: (p: Pending) => void }) {
  return (
    <>
      <RowCardList label="Users">
        {rows.map((u) => {
          const c = userRowCard(u, u.id === meId);
          return (
            <RowCard
              key={c.id}
              leading={
                <Avatar className="size-10">
                  <AvatarImage src={c.image ?? undefined} alt="" className="object-cover" />
                  <AvatarFallback>{initials(c.title)}</AvatarFallback>
                </Avatar>
              }
              title={
                <>
                  <span className="truncate">{c.title}</span>
                  {c.self && <span className="shrink-0 rounded-full border px-1.5 py-px text-[0.6875rem] font-semibold text-muted-foreground">You</span>}
                </>
              }
              subtitle={c.email}
              bloodGroup={c.bloodGroup}
              // the card's meta ("Volunteer · Active") is these two chips
              chips={
                <>
                  <UserStatusBadge status={c.status} />
                  <RoleLabel role={c.role} />
                </>
              }
              menu={
                <RowMenu
                  label={`Actions for ${c.title}`}
                  actions={c.actions}
                  onAction={(key) => {
                    if (key === "block") onAction({ user: u, kind: "status", value: "blocked" });
                    if (key === "unblock") onAction({ user: u, kind: "status", value: "active" });
                    if (key === "make-volunteer") onAction({ user: u, kind: "role", value: "volunteer" });
                    if (key === "make-admin") onAction({ user: u, kind: "role", value: "admin" });
                  }}
                />
              }
            />
          );
        })}
      </RowCardList>
      <div className="hidden overflow-x-auto md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead>User</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Blood</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((u) => {
              const self = u.id === meId;
              return (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-9">
                        <AvatarImage src={u.image ?? undefined} alt={u.name} className="object-cover" />
                        <AvatarFallback>{initials(u.name)}</AvatarFallback>
                      </Avatar>
                      <span className="font-semibold">
                        {u.name}
                        {self && <span className="ml-2 rounded-full border px-1.5 py-px text-[0.6875rem] font-semibold text-muted-foreground">You</span>}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{u.email}</TableCell>
                  <TableCell>{u.bloodGroup ? <BloodBadge group={u.bloodGroup} variant="quiet" /> : <span className="text-muted-foreground">–</span>}</TableCell>
                  <TableCell>
                    <RoleLabel role={u.role} />
                  </TableCell>
                  <TableCell>
                    <UserStatusBadge status={u.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <UserMenu user={u} self={self} onAction={onAction} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
