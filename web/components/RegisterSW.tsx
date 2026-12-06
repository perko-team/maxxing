"use client";
import { useEffect } from "react";
import { registerWorker, VAPID_PUBLIC } from "@/lib/push";

/** Registers the service worker once, so the app can be installed and receive reminders. */
export function RegisterSW() {
  useEffect(() => { if (VAPID_PUBLIC) void registerWorker(); }, []);
  return null;
}
