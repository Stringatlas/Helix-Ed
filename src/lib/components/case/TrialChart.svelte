<script lang="ts">
    /** Percent of patients free of infection over time, for both trial groups. */
    export let weeks: number[];
    export let treated: number[];
    export let control: number[];

    const H = 250;
    const pad = { t: 14, r: 18, b: 40, l: 44 };
    let w = 560;
    let at: number | null = null;

    $: end = weeks[weeks.length - 1];
    $: x = (v: number) => pad.l + ((w - pad.l - pad.r) * v) / end;
    const y = (v: number) => H - pad.b - ((H - pad.t - pad.b) * v) / 80;
    $: line = (d: number[]) => d.map((v, i) => `${i ? "L" : "M"}${x(weeks[i])} ${y(v)}`).join("");
    $: series = [
        { name: "Surgery, antibiotics and LB7", color: "#2fb84f", data: treated },
        { name: "Surgery and antibiotics only", color: "#8a8fe8", data: control },
    ];
    $: shown = at ?? weeks.length - 1;

    function move(e: PointerEvent) {
        const px = e.clientX - (e.currentTarget as Element).getBoundingClientRect().left;
        at = weeks.reduce((best, v, i) => (Math.abs(x(v) - px) < Math.abs(x(weeks[best]) - px) ? i : best), 0);
    }
    function key(e: KeyboardEvent) {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        at = Math.min(weeks.length - 1, Math.max(0, shown + (e.key === "ArrowRight" ? 1 : -1)));
    }
</script>

<div class="legend">
    <p class="when">Week {weeks[shown]}</p>
    {#each series as s}
        <p><span class="key" style="background: {s.color}"></span><strong>{s.data[shown]}%</strong> {s.name}</p>
    {/each}
</div>
<!-- svelte-ignore a11y-no-noninteractive-tabindex a11y-no-noninteractive-element-interactions -->
<div
    class="plot"
    bind:clientWidth={w}
    tabindex="0"
    role="group"
    aria-label="Chart of patients free of infection. Use the left and right arrow keys to read each week."
    on:pointermove={move}
    on:pointerdown={move}
    on:pointerleave={() => (at = null)}
    on:keydown={key}
    on:blur={() => (at = null)}
>
    <svg width={w} height={H} aria-hidden="true">
        {#each [0, 20, 40, 60, 80] as t}
            <line class="grid" x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} />
            <text x={pad.l - 8} y={y(t) + 4} text-anchor="end">{t}%</text>
        {/each}
        {#each weeks as v}<text x={x(v)} y={H - pad.b + 20} text-anchor="middle">{v}</text>{/each}
        <text x={(pad.l + w - pad.r) / 2} y={H - 3} text-anchor="middle">Weeks after surgery</text>
        <line class="cross" x1={x(weeks[shown])} x2={x(weeks[shown])} y1={pad.t} y2={H - pad.b} />
        {#each series as s}
            <path d={line(s.data)} stroke={s.color} />
            {#each s.data as v, i}<circle cx={x(weeks[i])} cy={y(v)} r={i === shown ? 6 : 4.5} fill={s.color} />{/each}
        {/each}
    </svg>
</div>
<div class="sr"><table>
    <caption>Patients free of infection</caption>
    <thead><tr><th scope="col">Week</th>{#each series as s}<th scope="col">{s.name}</th>{/each}</tr></thead>
    <tbody>{#each weeks as v, i}<tr><th scope="row">{v}</th><td>{treated[i]}%</td><td>{control[i]}%</td></tr>{/each}</tbody>
</table></div>

<style lang="scss">
    @include case-chart;

    .sr {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
    }

    .legend {
        display: grid;
        gap: 4px;
        margin-bottom: 10px;
        font-size: 15px;

        p {
            margin: 0;
        }

        strong {
            display: inline-block;
            min-width: 42px;
            color: $dk-text;
            font-variant-numeric: tabular-nums;
        }
    }

    .when {
        font-weight: 600;
        color: $dk-text;
    }

    .key {
        display: inline-block;
        width: 18px;
        height: 3px;
        margin-right: 10px;
        border-radius: 2px;
        vertical-align: middle;
    }

    .plot {
        // Sideways drags read the chart; up and down still scrolls the page.
        touch-action: pan-y;
        cursor: crosshair;

        &:focus-visible {
            outline: 3px solid $dk-accent;
            outline-offset: 2px;
        }
    }

    path {
        fill: none;
        stroke-width: 2;
        stroke-linejoin: round;
        stroke-linecap: round;
    }

    circle {
        stroke: #04190c;
        stroke-width: 2;
        transition: r 0.15s ease;
    }

    .cross {
        stroke: rgba(217, 239, 223, 0.45);
    }
</style>
