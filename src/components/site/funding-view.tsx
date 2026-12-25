"use client";

import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CircleCheck, CircleX, HandCoins, Loader2, Undo2 } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/shared/empty-state";
import ErrorState from "@/components/shared/error-state";
import PaginationBar from "@/components/shared/pagination-bar";
import TableSkeleton from "@/components/shared/table-skeleton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { endpoints, errorMessage } from "@/lib/api";
import { formatDate, formatTaka } from "@/lib/format";
import { MONTHLY_FUNDING_GOAL } from "@/lib/site";
import { cn } from "@/lib/utils";

const PRESETS = [100, 500, 1000, 2000];
const MIN = 10;
const MAX = 500000;

const results = {
  success: { icon: CircleCheck, title: "Payment successful", text: "Thank you. Your fund is now in the list below.", tone: "border-success/40 bg-success/10 text-success" },
  failed: { icon: CircleX, title: "Payment failed", text: "Nothing was charged. Please try again or use another method.", tone: "border-destructive/40 bg-destructive/10 text-destructive" },
  cancelled: { icon: Undo2, title: "Payment canceled", text: "You canceled the payment, nothing was charged.", tone: "border-warn/40 bg-warn/10 text-warn" },
} as const;

export default function FundingView() {
  const params = useSearchParams();
  // read once: the banner stays even after ?payment= is taken out of the address
  const [payment, setPayment] = useState(() => params.get("payment") as keyof typeof results | null);
  const result = payment && results[payment] ? results[payment] : null;

  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("500");

  const query = useQuery({
    queryKey: ["fundings", page],
    queryFn: () => endpoints.fundings({ page, limit: 10 }),
    placeholderData: keepPreviousData,
  });

  // the banner says how the payment went, so no toast. a reload should not show it again
  useEffect(() => {
    if (!payment) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("payment");
    url.searchParams.delete("tran");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  }, [payment]);

  const checkout = useMutation({
    mutationFn: (value: number) => endpoints.checkout(value),
    onSuccess: ({ url }) => {
      // sslcommerz hosts the payment page, it sends the user back to /funding after
      window.location.assign(url);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  function pay(e: React.FormEvent) {
    e.preventDefault();
    const value = Number(amount);
    if (!Number.isFinite(value) || value < MIN) return toast.error(`The smallest amount is ৳${MIN}`);
    if (value > MAX) return toast.error(`The largest amount is ${formatTaka(MAX)}`);
    checkout.mutate(Math.round(value));
  }

  const rows = query.data?.data ?? [];
  const total = query.data?.meta.totalAmount;
  const month = query.data?.meta.monthAmount;
  const monthName = new Date().toLocaleString("en", { month: "long" });
  const percent = month !== undefined ? Math.min(100, Math.round((month / MONTHLY_FUNDING_GOAL) * 100)) : 0;

  return (
    <div className="space-y-5">
      {result && (
        <div role="status" className={cn("flex items-start gap-3 rounded-xl border p-4", result.tone)}>
          <result.icon className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div className="flex-1">
            <p className="font-semibold">{result.title}</p>
            <p className="text-sm text-foreground">{result.text}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setPayment(null)}>
            Dismiss
          </Button>
        </div>
      )}

      {/* the total, this month's goal and the one action, in one frame split by hairlines */}
      <section aria-label="Funding so far" className="overflow-hidden rounded-xl border bg-border">
        <div className="grid gap-px md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_auto]">
          <div className="bg-card p-5 sm:p-6">
            <p className="eyebrow text-[0.75rem]">Total raised</p>
            <p className="mt-3 text-[2.125rem] leading-none font-semibold tracking-tight tabular-nums">{total !== undefined ? formatTaka(total) : "…"}</p>
            <p className="mt-2.5 text-sm text-muted-foreground tabular-nums">
              {query.data ? `From ${query.data.meta.total.toLocaleString()} ${query.data.meta.total === 1 ? "gift" : "gifts"}` : "All time"}
            </p>
          </div>
          <div className="bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <p className="eyebrow text-[0.75rem]">{monthName} goal</p>
              {month !== undefined && (
                <p className="text-sm text-muted-foreground tabular-nums">
                  <span className="font-semibold text-foreground">{formatTaka(month)}</span> of {formatTaka(MONTHLY_FUNDING_GOAL)} this month
                </p>
              )}
            </div>
            <Progress value={percent} aria-label={`${percent}% of this month's goal`} className="mt-4 h-2" />
            <p className="mt-3 text-sm text-muted-foreground">
              {month === undefined
                ? "Loading this month's total."
                : percent >= 100
                  ? "This month's costs are covered. Thank you."
                  : `${percent}% of this month's hosting and upkeep is covered.`}
            </p>
          </div>
          <div className="flex items-center bg-card p-5 sm:p-6">
            <Button size="lg" onClick={() => setOpen(true)} className="w-full md:w-auto">
              <HandCoins /> Give fund
            </Button>
          </div>
        </div>
      </section>

      <section aria-labelledby="gifts-title" className="overflow-hidden rounded-xl border bg-card">
        <div className="flex items-baseline justify-between gap-4 border-b px-5 py-4">
          <h2 id="gifts-title" className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
            Every gift
          </h2>
          <p className="text-sm text-muted-foreground">Newest first</p>
        </div>
        {query.isPending ? (
          <TableSkeleton rows={6} cols={4} className="rounded-none border-0" />
        ) : query.isError ? (
          <div className="p-4">
            <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
          </div>
        ) : rows.length === 0 ? (
          <EmptyState className="rounded-none border-0" icon={<HandCoins />} title="No funds yet" description="Be the first one to support the platform." />
        ) : (
          <div className={cn(query.isPlaceholderData && "opacity-60 transition-opacity")}>
            {/* phones: one gift per row, every column still there (number, name, date, amount) */}
            <ol aria-label="Gifts" className="divide-y sm:hidden">
              {rows.map((f, i) => (
                <li key={f._id} className="flex items-start gap-3 px-5 py-3.5">
                  <span className="w-6 shrink-0 pt-px text-sm text-muted-foreground tabular-nums">{(page - 1) * 10 + i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold break-words">{f.name}</span>
                    <span className="mt-0.5 block text-sm text-muted-foreground tabular-nums">{formatDate(f.paidAt ?? f.createdAt)}</span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">{formatTaka(f.amount)}</span>
                </li>
              ))}
            </ol>
            <div className="hidden overflow-x-auto sm:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="w-14">#</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Funding date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((f, i) => (
                  <TableRow key={f._id}>
                    <TableCell className="text-muted-foreground tabular-nums">{(page - 1) * 10 + i + 1}</TableCell>
                    <TableCell className="font-semibold">{f.name}</TableCell>
                    <TableCell className="text-muted-foreground tabular-nums">{formatDate(f.paidAt ?? f.createdAt)}</TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">{formatTaka(f.amount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            </div>
          </div>
        )}
        <PaginationBar meta={query.data?.meta} onPage={setPage} className="border-t px-4 py-3" />
      </section>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Give fund</DialogTitle>
            <DialogDescription>Your money helps us keep the platform running. You will pay on the secure SSLCommerz page.</DialogDescription>
          </DialogHeader>
          <form onSubmit={pay} className="grid gap-4">
            <div className="grid grid-cols-4 gap-2">
              {PRESETS.map((p) => (
                <Button
                  key={p}
                  type="button"
                  variant="outline"
                  aria-pressed={Number(amount) === p}
                  onClick={() => setAmount(String(p))}
                  className={cn("px-0 tabular-nums", Number(amount) === p ? "bg-foreground text-background" : "border-input")}
                >
                  {formatTaka(p)}
                </Button>
              ))}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="amount">Amount (BDT)</Label>
              <Input id="amount" type="number" inputMode="numeric" min={MIN} max={MAX} value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={checkout.isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={checkout.isPending}>
                {checkout.isPending && <Loader2 className="animate-spin" />} Pay {Number(amount) > 0 ? formatTaka(Number(amount)) : ""}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
