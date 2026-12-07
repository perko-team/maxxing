// Fake data layer: browser localStorage, same function shapes the real
// Supabase layer will have (see replica/schema.sql). No photo is ever stored.
import type { Analysis, Scan } from "./types";

const SCANS = "gl.scans";
const TASKS = "gl.tasks";
const DAYS = "gl.days";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: ignore, the app still works for this session */
  }
}

/** crypto.randomUUID only exists on https and localhost, so a phone on http://192.168.x.x needs a fallback. */
function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = new Uint8Array(16);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function listScans(): Scan[] {
  return read<Scan[]>(SCANS, []);
}
export function getScan(id: string): Scan | undefined {
  return listScans().find((s) => s.id === id);
}
export function latestScan(): Scan | undefined {
  return listScans()[0];
}
export function saveScan(analysis: Analysis): Scan {
  const scan: Scan = { id: newId(), createdAt: new Date().toISOString(), analysis };
  write(SCANS, [scan, ...listScans()].slice(0, 20));
  return scan;
}

export function todayKey(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}
export function doneMap(): Record<string, boolean> {
  return read<Record<string, boolean>>(TASKS, {});
}
export function setTaskDone(scanId: string, date: string, index: number, done: boolean) {
  const map = doneMap();
  map[`${scanId}:${date}:${index}`] = done;
  write(TASKS, map);
}
export function isTaskDone(scanId: string, date: string, index: number): boolean {
  return !!doneMap()[`${scanId}:${date}:${index}`];
}
/** Per-day tally, kept apart from scan ids so a re-scan never erases progress. */
export type DayLog = { done: number; total: number };
export function dayLogs(): Record<string, DayLog> {
  return read<Record<string, DayLog>>(DAYS, {});
}
export function saveDay(date: string, done: number, total: number) {
  const m = dayLogs();
  m[date] = { done, total };
  write(DAYS, m);
}

/** Replace the routine of a scan. When a step was removed, done-marks after it shift down by one so they stay on the right step. */
export function setRoutine(scanId: string, routine: Scan["analysis"]["routine"], removedIndex?: number) {
  write(SCANS, listScans().map((s) => (s.id === scanId ? { ...s, analysis: { ...s.analysis, routine } } : s)));
  if (removedIndex === undefined) return;
  const map = doneMap();
  const next: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(map)) {
    const [id, date, idx] = k.split(":");
    if (id !== scanId) { next[k] = v; continue; }
    const i = Number(idx);
    if (i === removedIndex) continue;
    next[`${id}:${date}:${i > removedIndex ? i - 1 : i}`] = v;
  }
  write(TASKS, next);
}

export function clearAll() {
  try {
    window.localStorage.removeItem(SCANS);
    window.localStorage.removeItem(TASKS);
    window.localStorage.removeItem(DAYS);
  } catch {
    /* ignore */
  }
}
