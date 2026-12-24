<script lang="ts">
    /** What the fund's share is worth on average, for the reader's own guess at the chance. */
    const COST = 20;
    const SHARE = 75;
    const MAX = 80;
    let chance = 50;
    $: value = (SHARE * chance) / 100;
    $: gain = value - COST;
    const money = (v: number) => `$${Math.abs(v).toFixed(1).replace(/\.0$/, "")} million`;
</script>

<dl>
    <div><dt>The fund pays</dt><dd>$20M</dd></div>
    <div><dt>It would own</dt><dd>25%</dd></div>
    <div><dt>If LB7 works, its share is worth</dt><dd>$75M</dd></div>
    <div><dt>If LB7 fails</dt><dd>$0</dd></div>
</dl>
<label>
    <span>Your guess: a <strong>{chance}%</strong> chance that it works</span>
    <input type="range" min="0" max="100" step="5" bind:value={chance} style="--fill: {chance}%" />
</label>
<div class="bars">
    <span class="cost" style="left: {(COST / MAX) * 100}%"></span>
    <span class="cost-label" style="left: {(COST / MAX) * 100}%">Cost, $20M</span>
    <span class="bar" style="width: {(value / MAX) * 100}%"></span>
</div>
<p aria-live="polite">
    <strong>{chance}% of $75 million is {money(value)}.</strong>
    {#if gain > 0}On average, that is {money(gain)} more than the fund pays.{:else if gain < 0}On average, that is {money(gain)} less than the fund pays.{:else}The fund only breaks even.{/if}
</p>

<style lang="scss">
    @include case-slider;

    dl {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px 20px;
        margin: 0 0 24px;
    }

    dl div {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
    }

    dt {
        font-size: 14px;
        line-height: 1.4;
    }

    dd {
        margin: 4px 0 0;
        font-size: 28px;
        font-weight: 700;
        color: $dk-text;
    }

    .bars {
        position: relative;
        height: 24px;
        margin: 44px 0 0;
        background: rgba(47, 184, 79, 0.14);
        border-radius: 0 4px 4px 0;
    }

    .bar {
        position: absolute;
        inset: 0 auto 0 0;
        background: #2fb84f;
        border-radius: 0 4px 4px 0;
        transition: width 0.2s ease;
    }

    .cost {
        position: absolute;
        z-index: 1;
        top: -8px;
        bottom: -8px;
        border-left: 1.5px dashed $dk-text;
    }

    .cost-label {
        position: absolute;
        top: -30px;
        font-size: 14px;
        font-weight: 600;
        white-space: nowrap;
        color: $dk-text;
        transform: translateX(-50%);
    }

    p {
        min-height: 52px;
        margin: 22px 0 0;
        font-size: 16px;
        line-height: 1.6;

        strong {
            color: $dk-text;
        }
    }
</style>
