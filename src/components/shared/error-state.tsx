import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-12 text-center">
      <div aria-hidden className="flex size-10 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
        <TriangleAlert className="size-[1.125rem]" />
      </div>
      <p className="mt-4 max-w-sm text-[1.0625rem] leading-snug font-semibold tracking-tight">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-5">
          Try again
        </Button>
      )}
    </div>
  );
}
