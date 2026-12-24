<script lang="ts">
    /** How the patient group narrows. Each bar is a part of the one above it. */
    const rows = [
        { label: "Joint implant infections a year", n: 40000 },
        { label: "Caused by Staph bacteria", n: 24000 },
        { label: "Resistant to the usual antibiotics", n: 8000 },
        { label: "A strain that LB7 can kill", n: 6000 },
    ];
    let picked = rows.length - 1;
    $: row = rows[picked];
    $: share = Math.round((row.n / rows[0].n) * 100);
</script>

<ul>
    {#each rows as r, i}
        <li>
            <button type="button" class:on={picked === i} aria-pressed={picked === i} on:click={() => (picked = i)} on:pointerenter={() => (picked = i)}>
                <span class="label">{r.label}</span>
                <span class="track"><span class="bar" style="width: {(r.n / rows[0].n) * 82}%"></span><strong>{r.n.toLocaleString("en-US")}</strong></span>
            </button>
        </li>
    {/each}
</ul>
<p>
    {#if picked === 0}These are all the patients in the market.{:else}{row.n.toLocaleString("en-US")} patients is {share}% of all joint implant infections.{/if}
    One course of LB7 is expected to cost $30,000.
</p>

<style lang="scss">
    ul {
        margin: 0;
        padding: 0;
        list-style: none;
    }

    button {
        display: block;
        width: 100%;
        padding: 9px 0;
        font: inherit;
        color: inherit;
        text-align: left;
        background: none;
        border: 0;
        cursor: pointer;

        &:focus-visible {
            outline: 3px solid $dk-accent;
            outline-offset: 2px;
        }
    }

    .label {
        display: block;
        margin-bottom: 6px;
        font-size: 15px;
    }

    .track {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .bar {
        height: 22px;
        border-radius: 0 4px 4px 0;
        background: #2fb84f;
        opacity: 0.55;
        transition: opacity 0.2s ease;
    }

    .on .bar {
        opacity: 1;
    }

    strong {
        color: $dk-text;
        font-size: 16px;
    }

    p {
        min-height: 52px;
        margin: 14px 0 0;
        font-size: 16px;
        line-height: 1.6;
    }
</style>
