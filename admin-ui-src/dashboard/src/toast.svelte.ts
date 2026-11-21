// Transient toast notifications for ephemeral event confirmations ("Saved.",
// "teammate added"). Errors and ongoing-state messages stay as inline
// banners next to what they describe — don't route those through here.
// <Toasts /> (mounted once in Dashboard.svelte) renders this list.

import { untrack } from "svelte";

export type Toast = {
  id: number;
  message: string;
  kind: "success" | "error";
};

let nextId = 0;

export const toasts = $state<Toast[]>([]);

// Both mutators run untracked: push/splice READ the array proxy before
// writing, so a synchronous call from inside an $effect would otherwise
// subscribe that effect to the array and loop it on every toast change
// (observed as an endless stack of toasts on the checkout-return effect).
export function toast(
  message: string,
  kind: Toast["kind"] = "success",
  durationMs = 4000,
) {
  const id = nextId++;
  untrack(() => toasts.push({ id, message, kind }));
  setTimeout(() => dismissToast(id), durationMs);
}

export function dismissToast(id: number) {
  untrack(() => {
    const i = toasts.findIndex((t) => t.id === id);
    if (i !== -1) toasts.splice(i, 1);
  });
}
