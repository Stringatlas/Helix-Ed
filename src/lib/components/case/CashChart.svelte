<script lang="ts">
    /** Money left each month, for whatever the fund decides to put in. */
    const START = 12;
    const BURN = 1.5;
    const RESULT = 18;
    const MONTHS = 24;
    const MAX = 35;

    const H = 240;
    const pad = { t: 26, r: 14, b: 40, l: 48 };
    let w = 560;
    let extra = 5;

    $: x = (m: number) => pad.l + ((w - pad.l - pad.r) * m) / MONTHS;
    const y = (v: number) => H - pad.b - ((H - pad.t - pad.b) * v) / MAX;
    $: cash = START + extra;
    $: out = cash / BURN;
    $: stop = Math.min(out, MONTHS);
    $: left = Math.max(0, cash - BURN * stop);
    $: spare = cash - BURN * RESULT;
    $: enough = spare >= 0;
</script>

<label>
    <span>The fund puts in <strong>${extra} million</strong></span>
    <input type="range" min="0" max="20" step="1" bind:value={extra} style="--fill: {(extra / 20) * 100}%" />
</label>
<div class="plot" bind:clientWidth={w}>
    <svg width={w} height={H} role="img" aria-label="With ${extra} million added, Larkmoor’s money lasts {out.toFixed(1)} months. The trial result comes in month {RESULT}.">
        {#each [0, 10, 20, 30] as t}
            <line class="grid" x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} />
            <text x={pad.l - 8} y={y(t) + 4} text-anchor="end">{t ? `$${t}M` : "$0"}</text>
        {/each}
        {#each [0, 6, 12, 18, 24] as m}<text x={x(m)} y={H - pad.b + 20} text-anchor="middle">{m}</text>{/each}
        <text x={(pad.l + w - pad.r) / 2} y={H - 3} text-anchor="middle">Months from now</text>
        <line class="ref" x1={x(RESULT)} x2={x(RESULT)} y1={pad.t} y2={H - pad.b} />
        <text class="strong" x={x(RESULT)} y={pad.t - 9} text-anchor="middle">Trial result, month {RESULT}</text>
        <path class="area" d="M{x(0)} {y(0)}L{x(0)} {y(cash)}L{x(stop)} {y(left)}L{x(stop)} {y(0)}Z" />
        <path class="line" d="M{x(0)} {y(cash)}L{x(stop)} {y(left)}" />
        <circle cx={x(stop)} cy={y(left)} r="5" />
    </svg>
</div>
<p aria-live="polite">
    {#if enough}
        <strong>The money reaches the result{spare > 0 ? `, with $${spare} million left` : ", with nothing left"}.</strong>
    {:else}
        <strong>The money runs out in month {Math.ceil(out)}, before the result.</strong>
    {/if}
    Larkmoor starts with ${START} million and spends ${BURN} million a month, trial included.
</p>

<style lang="scss">
    @include case-chart;
    @include case-slider;

    .ref {
        stroke: $dk-text;
        stroke-width: 1.5;
        stroke-dasharray: 6 4;
    }

    .strong {
        font-weight: 600;
        fill: $dk-text;
    }

    .area {
        fill: rgba(47, 184, 79, 0.12);
    }

    .line {
        fill: none;
        stroke: #2fb84f;
        stroke-width: 2;
        stroke-linecap: round;
    }

    circle {
        fill: #2fb84f;
        stroke: #04190c;
        stroke-width: 2;
    }

    p {
        min-height: 78px;
        margin: 10px 0 0;
        font-size: 16px;
        line-height: 1.6;

        strong {
            color: $dk-text;
        }
    }
</style>
