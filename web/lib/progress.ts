import { dayLogs, listScans } from "./store";
import type { Scan } from "./types";

export type Change = { label: string; from: number; to: number; delta: number };
export type Progress = {
  first: Scan;
  latest: Scan;
  scans: number;
  day: number;
  daysActive: number;
  scoreFrom: number;
  scoreTo: number;
  potential?: number;
  changes: Change[];
  compared: boolean;
};

/** First scan against the latest. With a single scan there is nothing to compare yet. */
export function getProgress(): Progress | undefined {
  const all = listScans();
  if (!all.length) return undefined;
  const latest = all[0];
  const first = all[all.length - 1];
  const compared = all.length > 1;
  const a = first.analysis, b = latest.analysis;
  let changes: Change[] = [];
  if (a.metrics?.length && b.metrics?.length) {
    changes = b.metrics.map((m) => {
      const old = a.metrics!.find((x) => x.key === m.key);
      return { label: m.label, from: old?.current ?? m.current, to: m.current, delta: m.current - (old?.current ?? m.current) };
    });
  } else {
    changes = [
      { label: "Symmetry", from: a.symmetry, to: b.symmetry, delta: b.symmetry - a.symmetry },
      { label: "Skin health", from: a.skin_health, to: b.skin_health, delta: b.skin_health - a.skin_health },
    ];
  }
  changes.sort((x, y) => y.delta - x.delta);
  const day = Math.max(1, Math.floor((Date.now() - new Date(first.createdAt).getTime()) / 86_400_000) + 1);
  const daysActive = Object.values(dayLogs()).filter((d) => d.done > 0).length;
  return { first, latest, scans: all.length, day, daysActive, scoreFrom: a.overall_score, scoreTo: b.overall_score, potential: b.overall_potential, changes, compared };
}
