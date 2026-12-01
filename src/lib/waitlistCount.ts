import { useSyncExternalStore } from "react";
import { supabase } from "./supabase";

// Number of real signups, shared by every component that shows it. null until loaded, or if it can't be read
// (e.g. supabase/waitlist_003_count.sql hasn't been run yet).
let signups: number | null = null;
let requested = false;
const listeners = new Set<() => void>();

// Reads the count again from the waitlist_count() database function. Call after a signup.
export async function refreshSignupCount() {
  requested = true;
  if (!supabase) return;
  const { data, error } = await supabase.rpc("waitlist_count");
  if (error || typeof data !== "number") return;
  signups = data;
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  if (!requested) refreshSignupCount();
  return () => listeners.delete(notify);
}

export function useSignupCount() {
  return useSyncExternalStore(
    subscribe,
    () => signups,
    () => null,
  );
}
