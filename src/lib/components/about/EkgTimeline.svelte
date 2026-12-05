<!--
    "Our Story" timeline: a flat ECG trace with one PQRST complex under each
    milestone. A neon sweep runs along the trace and each date glows while the
    sweep passes over its beat.
-->
<script lang="ts">
    import { onMount } from "svelte";
    import biobrawlMark from "$lib/images/about/biobrawl-mark.png";
    import helixedMark from "$lib/images/about/helixed-mark.png";

    const milestones: { date: string; title: string; text: string; icon: "biobrawl" | "helixed" | "layers" | "trophy"; last?: boolean }[] = [
        { date: "May 2024", title: "The first BioBrawl", text: "High school club leaders in the BISV USABO Club ran the first BioBrawl, a biology competition.", icon: "biobrawl" },
        { date: "Summer 2024", title: "HelixEd is founded", text: "The same team grew beyond biology and launched HelixEd's first online summer courses.", icon: "helixed" },
        {
            date: "2025–2026",
            title: "Six subjects, two divisions",
            text: "Courses grew to six subjects, taught by university instructors and supported by high school TAs. BioBrawl added middle school and high school divisions.",
            icon: "layers",
        },
        { date: "January 2027", title: "The 4th BioBrawl", text: "BioBrawl returns for its fourth competition.", icon: "trophy", last: true },
    ];

    const W = 1240;
    const H = 100;
    const Y = 70;
    const XS = [155, 465, 775, 1085];
    const DUR = 4.65; // seconds per sweep (50 bpm)
    const DASH = 0.03;

    // Build the trace and remember the path prefix up to the P wave start and
    // the T wave end of each beat, to time the date glows.
    let d = `M20,${Y}`;
    const prefixes: [string, string][] = [];
    for (const x of XS) {
        d += ` L${x - 78},${Y}`;
        const pStart = d;
        d += ` C${x - 72},${Y} ${x - 68},${Y - 13} ${x - 60},${Y - 13} C${x - 52},${Y - 13} ${x - 48},${Y} ${x - 42},${Y}`;
        d += ` L${x - 16},${Y} L${x - 10},${Y + 9} L${x - 2},${Y - 64}`;
        d += ` L${x + 6},${Y + 22} L${x + 12},${Y} L${x + 26},${Y + 1}`;
        d += ` C${x + 36},${Y + 1} ${x + 42},${Y - 22} ${x + 54},${Y - 22} C${x + 66},${Y - 22} ${x + 70},${Y} ${x + 80},${Y}`;
        prefixes.push([pStart, d]);
    }
    d += ` L${W - 20},${Y}`;

    let root: HTMLElement;
    let svg: SVGSVGElement;
    let trace: SVGPathElement;
    let dateEls: HTMLElement[] = [];
    let playing = false;

    onMount(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const total = trace.getTotalLength();
        const frac = (part: string) => {
            const probe = document.createElementNS("http://www.w3.org/2000/svg", "path");
            probe.setAttribute("d", part);
            svg.appendChild(probe);
            const f = probe.getTotalLength() / total;
            probe.remove();
            return f;
        };

        const on = "0 0 10px rgba(60,255,90,.95), 0 0 22px rgba(60,255,90,.55)";
        const off = "0 0 0 rgba(60,255,90,0)";
        const anims: Animation[] = [];

        dateEls.forEach((el, i) => {
            const f0 = frac(prefixes[i][0]);
            const f1 = frac(prefixes[i][1]);
            const win = f1 - f0 + DASH;
            const start = f0 - DASH;
            const delay = ((((start % 1) + 1) % 1) * DUR) * 1000;
            anims.push(
                el.animate(
                    [
                        { textShadow: off, offset: 0 },
                        { textShadow: on, offset: win * 0.18 },
                        { textShadow: on, offset: win * 0.7 },
                        { textShadow: off, offset: win },
                        { textShadow: off, offset: 1 },
                    ],
                    { duration: DUR * 1000, delay, iterations: Infinity, easing: "linear" }
                )
            );
        });
        playing = true;

        return () => anims.forEach((a) => a.cancel());
    });
</script>

<div class="timeline" class:playing bind:this={root}>
    <svg bind:this={svg} viewBox="0 0 {W} {H}" aria-hidden="true">
        <path bind:this={trace} class="trace" {d} />
        <path class="sweep" {d} pathLength="100" stroke-dasharray="3 97" />
    </svg>
    <ol class="steps">
        {#each milestones as m, i}
            <li style="--c: {i + 1}">
                <p class="date" class:last={m.last} bind:this={dateEls[i]}>{m.date}</p>
                <div class="body">
                    <div class="tile" aria-hidden="true">
                        {#if m.icon === "biobrawl"}
                            <img class="mark bb" src={biobrawlMark} alt="" width="42" height="42" />
                        {:else if m.icon === "helixed"}
                            <img class="mark hx" src={helixedMark} alt="" width="30" height="40" />
                        {:else if m.icon === "layers"}
                            <svg width="34" height="34" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"
                                ><rect x="40" y="168" width="176" height="40" rx="8" /><rect x="56" y="120" width="160" height="40" rx="8" /><rect x="32" y="72" width="168" height="40" rx="8" /><line
                                    x1="76"
                                    y1="168"
                                    x2="76"
                                    y2="208"
                                /><line x1="92" y1="120" x2="92" y2="160" /><line x1="68" y1="72" x2="68" y2="112" /></svg
                            >
                        {:else}
                            <svg width="34" height="34" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"
                                ><path d="M56 56v55.1c0 39.7 31.8 72.6 71.5 72.9A72 72 0 0 0 200 112V56Z" /><line x1="96" y1="224" x2="160" y2="224" /><line x1="128" y1="184" x2="128" y2="224" /><path
                                    d="M200 128h8a32 32 0 0 0 32-32V80a8 8 0 0 0-8-8h-32"
                                /><path d="M56 128h-8.6A32 32 0 0 1 16 96V80a8 8 0 0 1 8-8h32" /></svg
                            >
                        {/if}
                    </div>
                    <div class="copy">
                        <h3>{m.title}</h3>
                        <p class="text">{m.text}</p>
                    </div>
                </div>
            </li>
        {/each}
    </ol>
</div>

<style lang="scss">
    .timeline > svg {
        display: block;
        width: 100%;
        height: auto;
        overflow: visible;
    }
    .trace {
        fill: none;
        stroke: #7fbf8f;
        stroke-width: 3;
        stroke-linecap: round;
        stroke-linejoin: round;
    }
    .sweep {
        fill: none;
        stroke: $green-glow;
        stroke-width: 4;
        stroke-linecap: round;
        stroke-linejoin: round;
        filter: drop-shadow(0 0 4px $green-glow);
        opacity: 0;
    }
    .playing .sweep {
        opacity: 1;
        animation: sweep 4.65s linear infinite;
    }
    @keyframes sweep {
        from {
            stroke-dashoffset: 100;
        }
        to {
            stroke-dashoffset: 0;
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .playing .sweep {
            animation: none;
        }
    }

    // Desktop: dates (row 1) sit above the trace (row 2), each over its beat; the
    // milestone cards (row 3) sit below. The list items dissolve into the grid.
    .timeline {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        grid-template-rows: auto auto auto;
        row-gap: 0;
    }
    .timeline > svg {
        grid-row: 2;
        grid-column: 1 / -1;
    }
    .steps {
        display: contents;
        list-style: none;
        margin: 0;
        padding: 0;
    }
    li {
        display: contents;
    }
    .date {
        grid-row: 1;
        grid-column: var(--c);
        margin: 0 0 16px;
        text-align: center;
        font-size: 16px;
        font-weight: 800;
        color: #008a00;
        &.last {
            color: #00a000;
        }
    }
    .body {
        grid-row: 3;
        grid-column: var(--c);
        margin-top: 22px;
        padding: 0 16px;
        text-align: center;
    }
    .tile {
        width: 64px;
        height: 64px;
        margin: 0 auto 14px;
        border-radius: 16px;
        background: #fff;
        border: 1px solid #d9e6d5;
        box-shadow: 0 4px 14px rgba(4, 33, 12, 0.06);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #008a00;
        flex-shrink: 0;
    }
    .mark {
        display: block;
        object-fit: contain;
        &.bb {
            width: 42px;
            height: 42px;
        }
        &.hx {
            width: 30px;
            height: 40px;
        }
    }
    h3 {
        margin: 0 0 8px;
        font-size: 18px;
        line-height: 1.3;
        font-weight: 800;
        color: $ink;
    }
    .text {
        margin: 0;
        font-size: 15px;
        line-height: 1.6;
        color: $ink-muted;
    }

    // Phones: no trace, a vertical stack of dated rows.
    @media (max-width: $mobile-width) {
        .timeline {
            display: block;
        }
        .timeline > svg {
            display: none;
        }
        .steps {
            display: flex;
            flex-direction: column;
            gap: 26px;
        }
        li {
            display: block;
        }
        .date {
            margin: 0 0 10px;
            text-align: left;
        }
        .body {
            display: flex;
            gap: 16px;
            align-items: flex-start;
            margin-top: 0;
            padding: 0;
            text-align: left;
        }
        .tile {
            margin: 0;
            width: 56px;
            height: 56px;
        }
        .copy {
            min-width: 0;
        }
    }
</style>
