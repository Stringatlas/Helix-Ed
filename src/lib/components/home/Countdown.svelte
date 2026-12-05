<script lang="ts">
    import { createEventDispatcher, onDestroy, onMount } from "svelte";

    /** ISO timestamp the countdown runs to. */
    export let deadline: string;

    const dispatch = createEventDispatcher<{ closed: void }>();

    // null until mounted: SSR renders "--" placeholders (a server-time value
    // would be stale in prerendered HTML and mismatch on hydration).
    let left: number | null = null;
    $: valid = !Number.isNaN(new Date(deadline).getTime());
    let timer: ReturnType<typeof setInterval> | undefined;
    let fired = false;

    function tick() {
        if (Number.isNaN(new Date(deadline).getTime())) return;
        left = Math.max(0, new Date(deadline).getTime() - Date.now());
        if (left <= 0 && !fired) {
            fired = true;
            if (timer) clearInterval(timer);
            dispatch("closed");
        }
    }

    onMount(() => {
        tick();
        if (!fired) timer = setInterval(tick, 1000);
    });
    onDestroy(() => {
        if (timer) clearInterval(timer);
    });

    const pad = (n: number) => (n < 10 ? "0" + n : "" + n);

    $: secs = left === null ? null : Math.floor(left / 1000);
    $: d = secs === null ? null : Math.floor(secs / 86400);
    $: h = secs === null ? null : Math.floor((secs % 86400) / 3600);
    $: m = secs === null ? null : Math.floor((secs % 3600) / 60);
    $: s = secs === null ? null : secs % 60;
    $: tiles = [
        { label: "days", value: d === null ? "--" : "" + d, hi: true },
        { label: "hours", value: h === null ? "--" : pad(h!), hi: false },
        { label: "minutes", value: m === null ? "--" : pad(m!), hi: false },
        { label: "seconds", value: s === null ? "--" : pad(s!), hi: false },
    ];
    $: srText =
        d === null
            ? "Registration closing soon"
            : `Registration closes in ${d} ${d === 1 ? "day" : "days"}`;
</script>

{#if valid}
    <span class="sr-only">{srText}</span>
    <div class="tiles" aria-live="off" aria-hidden="true">
        {#each tiles as t}
            <div class="tile">
                <div class="num" class:hi={t.hi}>{t.value}</div>
                <div class="label">{t.label}</div>
            </div>
        {/each}
    </div>
{/if}

<style lang="scss">
    .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
    }

    .tiles {
        display: flex;
        gap: 12px;

        @media (max-width: $mobile-width) {
            gap: 8px;
        }
    }

    .tile {
        width: 80px;
        padding: 12px 0 10px;
        text-align: center;
        background: rgba(2, 16, 7, 0.55);
        border: 1px solid rgba(124, 252, 138, 0.28);
        border-radius: 14px;

        @media (max-width: $mobile-width) {
            width: 68px;
        }
    }

    .num {
        font-size: 32px;
        font-weight: 700;
        line-height: 1.1;
        color: $dk-text;
        font-variant-numeric: tabular-nums;

        &.hi {
            color: $dk-accent;
        }

        @media (max-width: $mobile-width) {
            font-size: 26px;
        }
    }

    .label {
        margin-top: 4px;
        font-size: 12px;
        color: $dk-muted;
    }
</style>
