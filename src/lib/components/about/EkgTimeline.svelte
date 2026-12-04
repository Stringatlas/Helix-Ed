<!--
    "Our Story" timeline: a flat ECG trace with one PQRST complex under each
    milestone. A neon sweep runs along the trace and each date glows while the
    sweep passes over its beat.
-->
<script lang="ts">
    import { onMount } from "svelte";

    const milestones = [
        { date: "May 2024", title: "The first BioBrawl", text: "High school club leaders in the BISV USABO Club ran the first BioBrawl, a biology competition." },
        { date: "Summer 2024", title: "HelixEd is founded", text: "The same team grew beyond biology and launched HelixEd's first online summer courses." },
        {
            date: "2025–2026",
            title: "Six subjects, two divisions",
            text: "Courses grew to six subjects, taught by university instructors and supported by high school TAs. BioBrawl added middle school and high school divisions.",
        },
        { date: "January 2027", title: "The 4th BioBrawl", text: "BioBrawl returns for its fourth competition.", last: true },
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
    <ol class="labels">
        {#each milestones as m, i}
            <li>
                <p class="date" class:last={m.last} bind:this={dateEls[i]}>{m.date}</p>
                <h3>{m.title}</h3>
                <p class="text">{m.text}</p>
            </li>
        {/each}
    </ol>
</div>

<style lang="scss">
    svg {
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

    .labels {
        list-style: none;
        margin: 18px 0 0;
        padding: 0;
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));

        @media (max-width: $mobile-width) {
            grid-template-columns: 1fr;
            gap: 22px;
            margin-top: 28px;
        }
    }
    li {
        text-align: center;
        padding: 0 16px;
        @media (max-width: $mobile-width) {
            padding: 0;
        }
    }
    .date {
        margin: 0 0 6px;
        font-size: 15px;
        font-weight: 800;
        color: $green-text;
        &.last {
            color: #00a000;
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
</style>
