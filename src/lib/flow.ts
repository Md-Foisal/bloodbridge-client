// "How a request moves": one short number line under each step, from /stats/flow.
// a figure from fewer than MIN_SAMPLE requests is hidden, never guessed

export const MIN_SAMPLE = 5;

export interface FlowFigure {
  medianMinutes?: number | null;
  share?: number | null;
  count: number;
}
export interface FlowStats {
  toDonor: FlowFigure;
  toDone: FlowFigure;
  doneIn24h: FlowFigure;
  canceled: FlowFigure;
  updatedAt?: string;
}

// "40 min" / "3 h" / "1 day" / "4 days", rounded the way people say it
export function duration(minutes: number) {
  if (minutes < 60) return `${Math.max(1, Math.round(minutes / 5) * 5 || 1)} min`;
  const h = minutes / 60;
  if (h < 24) return `${Math.round(h)} h`;
  const d = Math.round(h / 24);
  return `${d} ${d === 1 ? "day" : "days"}`;
}

const enough = (f?: FlowFigure) => Boolean(f && f.count >= MIN_SAMPLE);
const pct = (share: number) => `${Math.round(share * 100)}%`;

// the line under each step, or null to hide it
export function flowLines(s: FlowStats | undefined | null) {
  const toDonor = s && enough(s.toDonor) && s.toDonor.medianMinutes != null ? s.toDonor.medianMinutes : null;
  const toDone = s && enough(s.toDone) && s.toDone.medianMinutes != null ? s.toDone.medianMinutes : null;
  const in24 = s && enough(s.doneIn24h) && s.doneIn24h.share != null ? s.doneIn24h.share : null;
  const canceled = s && enough(s.canceled) && s.canceled.share != null ? s.canceled.share : null;
  return {
    // under Pending: "Usually 3 h to find a donor"
    pending: toDonor === null ? null : `Usually ${duration(toDonor)} to find a donor`,
    // under In progress: "Usually 1 day from a donor's yes to done"
    inprogress: toDone === null ? null : `Usually ${duration(toDone)} from a donor's yes to done`,
    // under Done: "62% are done within a day of posting"
    done: in24 === null ? null : `${pct(in24)} are done within a day of posting`,
    // on the cancel branch: "8% end canceled"
    canceled: canceled === null ? null : `${pct(canceled)} end canceled`,
  };
}
