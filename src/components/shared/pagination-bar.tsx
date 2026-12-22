"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PageMeta } from "@/lib/types";
import { cn } from "@/lib/utils";

// numbered pages with prev / next, hides itself when there is only one page
export default function PaginationBar({ meta, onPage, className }: { meta?: PageMeta; onPage: (page: number) => void; className?: string }) {
  if (!meta || meta.pages <= 1) return null;
  const { page, pages, total, limit } = meta;
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  const nums: (number | "...")[] = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== "...") nums.push("...");
  }

  return (
    <div className={cn("flex flex-col items-center justify-between gap-3 sm:flex-row", className)}>
      <p className="text-sm text-muted-foreground tabular-nums">
        <span className="font-medium text-foreground">
          {from}–{to}
        </span>{" "}
        of {total.toLocaleString()}
      </p>
      <nav className="flex items-center gap-1" aria-label="Pagination">
        <Button variant="ghost" size="icon-sm" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
          <ChevronLeft />
        </Button>
        {nums.map((n, i) =>
          n === "..." ? (
            <span key={`gap-${i}`} aria-hidden className="px-1 text-muted-foreground">
              …
            </span>
          ) : (
            <Button
              key={n}
              variant="ghost"
              size="icon-sm"
              className={cn("tabular-nums", n === page && "bg-foreground text-background hover:bg-foreground hover:text-background dark:hover:bg-foreground")}
              onClick={() => onPage(n)}
              aria-current={n === page ? "page" : undefined}
            >
              {n}
            </Button>
          ),
        )}
        <Button variant="ghost" size="icon-sm" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page">
          <ChevronRight />
        </Button>
      </nav>
    </div>
  );
}
