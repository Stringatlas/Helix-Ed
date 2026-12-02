import { derived } from "svelte/store";
import { currentEvent } from "$lib/stores/stores";

/** Epoch ms of `closesAt`, or null when absent or unparseable ("no deadline"). */
export function parseDeadline(closesAt: string | undefined | null): number | null {
    if (!closesAt) return null;
    const t = new Date(closesAt).getTime();
    return Number.isNaN(t) ? null : t;
}

// setTimeout overflows (fires immediately) above 2^31-1 ms.
const MAX_DELAY = 2 ** 31 - 1;

/**
 * Single source of truth for "is registration open". True only when
 * `isOpen === true` and the deadline (if any valid one) has not passed.
 * In the browser it flips itself at `closesAt`.
 */
export const registrationOpen = derived<typeof currentEvent, boolean>(
    currentEvent,
    ($event, set) => {
        const reg = $event?.registration;
        if (reg?.isOpen !== true) {
            set(false);
            return;
        }
        const deadline = parseDeadline(reg.closesAt);
        if (deadline === null) {
            set(true);
            return;
        }
        let timer: ReturnType<typeof setTimeout> | undefined;
        const check = () => {
            const left = deadline - Date.now();
            set(left > 0);
            if (left > 0 && typeof window !== "undefined") {
                timer = setTimeout(check, Math.min(left, MAX_DELAY));
            }
        };
        check();
        return () => {
            if (timer) clearTimeout(timer);
        };
    },
    false,
);

export const registerHref = derived(currentEvent, ($event) => $event?.registration?.link || "/register");
