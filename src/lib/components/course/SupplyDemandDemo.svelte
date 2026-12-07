<script lang="ts">
    /*
        Hands-on supply and demand chart for economics course pages. Drag the
        chart sideways, or use the slider, to shift demand; the equilibrium
        point and the price and quantity readouts follow.

        Model, in chart units 0–100: supply P = 0.9Q + 5, demand P = a − Q,
        where a = 100 + shift. Equilibrium: Q = (a − 5) / 1.9, P = a − Q.
    */
    let shift = 0;
    const MIN = -40;
    const MAX = 40;

    const W = 400;
    const H = 260;
    const x = (q: number) => 40 + q * 3.3;
    const y = (p: number) => 230 - p * 2.05;

    $: a = 100 + shift;
    $: q = (a - 5) / 1.9;
    $: p = a - q;
    // Draw only the part of the demand line inside the 0–100 box.
    $: q0 = Math.max(0, a - 100);
    $: q1 = Math.min(100, a);

    let svg: SVGSVGElement;
    let drag: { x: number; shift: number } | null = null;

    function down(e: PointerEvent) {
        drag = { x: e.clientX, shift };
        svg.setPointerCapture(e.pointerId);
    }
    function move(e: PointerEvent) {
        if (!drag) return;
        const unitsPerPx = W / svg.getBoundingClientRect().width / 3.3;
        const next = Math.round(drag.shift + (e.clientX - drag.x) * unitsPerPx);
        shift = Math.min(MAX, Math.max(MIN, next));
    }
    function up() {
        drag = null;
    }
</script>

<div class="demo">
    <div class="chart">
        <svg
            bind:this={svg}
            viewBox="0 0 {W} {H}"
            role="img"
            aria-label="Supply and demand chart. Price {Math.round(p)} dollars, quantity {Math.round(q)}."
            on:pointerdown={down}
            on:pointermove={move}
            on:pointerup={up}
            on:pointercancel={up}
        >
            <path d="M40,20 V230 H380" class="axis" />
            <line x1={x(0)} y1={y(5)} x2={x(100)} y2={y(95)} class="supply" />
            <line x1={x(q0)} y1={y(a - q0)} x2={x(q1)} y2={y(a - q1)} class="demand" />
            <path d="M40,{y(p)} H{x(q)} V230" class="guide" />
            <circle cx={x(q)} cy={y(p)} r="9" class="eq" />
        </svg>
        <div class="legend">
            <span><i class="sw supply-sw"></i>Supply</span>
            <span><i class="sw demand-sw"></i>Demand</span>
        </div>
    </div>
    <div class="side">
        <div class="read">
            <div>
                <span class="k">Price</span>
                <output>${Math.round(p)}</output>
            </div>
            <div>
                <span class="k">Quantity sold</span>
                <output>{Math.round(q)}</output>
            </div>
        </div>
        <label class="rng">
            <span class="k">Demand</span>
            <input type="range" min={MIN} max={MAX} bind:value={shift} />
        </label>
    </div>
</div>

<style lang="scss">
    .demo {
        display: grid;
        grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
        gap: 28px;
        align-items: center;
        margin-top: 8px;
        @media (max-width: 900px) {
            grid-template-columns: minmax(0, 1fr);
            gap: 18px;
        }
    }
    .chart {
        background: $surface;
        border: 1px solid $border-soft;
        border-radius: $radius-tile + 2px;
        padding: 12px;
    }
    svg {
        display: block;
        width: 100%;
        height: auto;
        cursor: ew-resize;
        // Let horizontal drags move the chart while vertical swipes still scroll.
        touch-action: pan-y;
    }
    .axis {
        fill: none;
        stroke: $ink-faint;
        stroke-width: 2;
    }
    .supply,
    .demand {
        stroke-width: 4;
        stroke-linecap: round;
    }
    .supply {
        stroke: $ink;
    }
    .demand {
        stroke: $green-deep;
    }
    .guide {
        fill: none;
        stroke: $ink-faint;
        stroke-width: 1.5;
        stroke-dasharray: 4 5;
    }
    .eq {
        fill: #fff;
        stroke: $ink;
        stroke-width: 3.5;
    }
    .legend {
        display: flex;
        gap: 18px;
        margin-top: 6px;
        padding-left: 6px;
        font-size: 13px;
        color: $ink-faint;
    }
    .sw {
        display: inline-block;
        width: 18px;
        height: 3px;
        border-radius: 2px;
        margin-right: 6px;
        vertical-align: middle;
    }
    .supply-sw {
        background: $ink;
    }
    .demand-sw {
        background: $green-deep;
    }
    .read {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        div {
            background: $surface-tint;
            border-radius: $radius-tile;
            padding: 14px 16px;
        }
    }
    .k {
        display: block;
        font-size: 13px;
        font-weight: 600;
        color: $ink-faint;
    }
    output {
        font-size: 32px;
        font-weight: 800;
        color: $ink;
        font-variant-numeric: tabular-nums;
    }
    .rng {
        display: block;
        margin-top: 16px;
    }
    input[type="range"] {
        width: 100%;
        height: 44px;
        accent-color: $green-deep;
    }
</style>
