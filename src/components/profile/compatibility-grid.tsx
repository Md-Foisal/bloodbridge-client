import Panel from "@/components/shared/panel";
import { canGiveTo, canReceiveFrom, COMPATIBILITY_NOTE } from "@/lib/compatibility";
import { BLOOD_GROUPS, type BloodGroup } from "@/lib/constants";
import { cn } from "@/lib/utils";

function Row({ label, on }: { label: string; on: BloodGroup[] }) {
  return (
    <div>
      <p className="flex items-baseline justify-between gap-3">
        <span className="eyebrow text-[0.75rem]">{label}</span>
        <span className="text-sm text-muted-foreground tabular-nums">
          {on.length} of {BLOOD_GROUPS.length}
        </span>
      </p>
      <ul className="mt-2.5 grid grid-cols-8 gap-1.5 @max-xs:grid-cols-4">
        {BLOOD_GROUPS.map((g) => {
          const yes = on.includes(g);
          return (
            <li
              key={g}
              className={cn(
                "flex h-9 items-center justify-center rounded-lg border text-sm font-semibold tabular-nums",
                yes ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground",
              )}
            >
              <span className={yes ? undefined : "opacity-80"}>{g.replace("-", "−")}</span>
              <span className="sr-only">{yes ? ", yes" : ", no"}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// the general red cell rule for the user's own group
export default function CompatibilityGrid({ group, className }: { group: BloodGroup; className?: string }) {
  return (
    <Panel
      title="Compatibility"
      titleId="compatibility-title"
      description={
        <>
          For your group, <span className="font-semibold text-foreground">{group.replace("-", "−")}</span>.
        </>
      }
      className={className}
    >
      <div className="space-y-5">
        <Row label="You can give to" on={canGiveTo(group)} />
        <Row label="You can receive from" on={canReceiveFrom(group)} />
      </div>
      <p className="mt-5 border-t pt-4 text-sm text-muted-foreground">{COMPATIBILITY_NOTE}</p>
    </Panel>
  );
}
