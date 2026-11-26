"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Dynamic copyright year, computed on the client so the static shell never contains a stale date. */
export function CurrentYear() {
  const year = useSyncExternalStore(subscribe, () => new Date().getFullYear(), () => null);
  return <span suppressHydrationWarning>{year ?? ""}</span>;
}
