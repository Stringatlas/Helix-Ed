<script lang="ts">
    import { onDestroy, onMount } from "svelte";

    /** Timestamp the countdown runs to. */
    export let deadline: string;

    // null until mounted so server HTML and hydration agree.
    let left: number | null = null;
    let timer: ReturnType<typeof setInterval> | undefined;

    function tick() {
        const t = new Date(deadline).getTime();
        if (!Number.isNaN(t)) left = Math.max(0, t - Date.now());
    }

    onMount(() => {
        tick();
        timer = setInterval(tick, 1000);
    });
    onDestroy(() => {
        if (timer) clearInterval(timer);
    });

    const pad = (n: number) => (n < 10 ? "0" + n : "" + n);
    $: secs = left === null ? null : Math.floor(left / 1000);
    $: tiles = [
        { label: "days", value: secs === null ? "--" : "" + Math.floor(secs / 86400), hi: true },
        { label: "hours", value: secs === null ? "--" : pad(Math.floor((secs % 86400) / 3600)), hi: false },
        { label: "min", value: secs === null ? "--" : pad(Math.floor((secs % 3600) / 60)), hi: false },
        { label: "sec", value: secs === null ? "--" : pad(secs % 60), hi: false },
    ];
</script>

<div class="count">
    <span class="sr-only">{secs === null ? "Registration closing soon" : `Registration closes in ${tiles[0].value} days`}</span>
    <div class="lead" aria-hidden="true">Registration<br />closes in</div>
    <div class="tiles" aria-hidden="true">
        {#each tiles as t}
            <div class="tile">
                <div class="num" class:hi={t.hi}>{t.value}</div>
                <div class="label">{t.label}</div>
            </div>
        {/each}
    </div>
</div>

<style lang="scss">
    .count {
        display: inline-flex;
        align-items: center;
        gap: 16px;
        padding: 10px 14px;
        border-radius: 14px;
        background: rgba(2, 16, 7, 0.55);
        font-variant-numeric: tabular-nums;
    }

    .lead {
        font-size: 14px;
        line-height: 1.3;
        font-weight: 600;
        color: $dk-body;
    }

    .tiles {
        display: flex;
        gap: 6px;
    }

    .tile {
        width: 62px;
        padding: 6px 0 5px;
        text-align: center;
        background: rgba(255, 255, 255, 0.04);
        border-radius: 8px;

        @media (max-width: 420px) {
            width: 52px;
        }
    }

    .num {
        font-size: 24px;
        font-weight: 700;
        line-height: 1.1;
        color: $dk-text;

        &.hi {
            color: $dk-accent;
        }
    }

    .label {
        font-size: 11px;
        color: #8fb89a;
    }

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
</style>
