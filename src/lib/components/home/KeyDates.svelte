<script lang="ts">
    import { currentEvent } from "$lib/stores/stores";
    import { reveal } from "$lib/actions/reveal";
    import RefundedDeposit from "$lib/components/icons/RefundedDeposit.svelte";

    $: items = ($currentEvent?.schedule ?? []).filter((i) => i?.label?.trim() && i?.when?.trim());
    $: ev = $currentEvent;
    // Fallback when the CMS schedule is empty: build from the event's own fields.
    $: fallback = [
        { label: "Registration opens", when: ev?.registration?.opens },
        { label: "Rules Workshop", when: ev?.rulesWorkshop?.date },
        { label: "Registration deadline", when: ev?.registration?.closes },
        { label: "Mock competition", when: ev?.mock?.date },
        {
            label: "Competition",
            when: [ev?.date, ev?.time].filter((x) => x?.trim()).join(", "),
        },
    ]
        .filter((i) => i.when?.trim())
        .map((i) => ({ _key: i.label, label: i.label, when: i.when as string, note: "" }));
    $: rows = items.length ? items : fallback;
    $: fee = $currentEvent?.registrationFee ?? 10;
</script>

<section id="dates" class="dates">
    <div class="wrap">
        {#if rows.length}
        <div class="card" use:reveal>
            <h3>{$currentEvent?.name ?? "BioBrawl"} dates</h3>
            <ul>
                {#each rows as item, i (item._key ?? i)}
                    <li>
                        <strong class="when">{item.when}</strong>
                        <span class="label">
                            {item.label}
                            {#if item.note?.trim()}
                                <span class="note">{item.note.trim()}</span>
                            {/if}
                        </span>
                    </li>
                {/each}
            </ul>
        </div>
        {/if}
        <div class="deposit" use:reveal={{ delay: 80 }}>
            <div class="tile"><RefundedDeposit size={38} /></div>
            <h2>About the ${fee} deposit</h2>
            <p>
                The deposit encourages registered teams to follow through and is fully refunded once
                a team completes both events.
            </p>
        </div>
    </div>
</section>

<style lang="scss">
    .dates {
        @include dk-section($y: 72px);
    }

    .wrap {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        align-items: center;
        gap: 64px;
        max-width: 1400px;
        margin: 0 auto;

        @media (max-width: $mobile-width) {
            grid-template-columns: 1fr;
            gap: 36px;
        }
    }

    .card {
        @include dk-card;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
        padding: 40px;

        @media (max-width: $mobile-width) {
            padding: 24px;
        }
    }

    h3 {
        margin: 0 0 28px;
        font-size: 24px;
        font-weight: 700;
        color: $dk-text;
    }

    ul {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 22px;
    }

    li {
        display: flex;
        gap: 20px;
        align-items: baseline;
        padding-bottom: 18px;
        border-bottom: 1px solid rgba(0, 224, 0, 0.18);

        &:last-child {
            padding-bottom: 0;
            border-bottom: 0;
        }

        @media (max-width: $mobile-width) {
            flex-direction: column;
            gap: 6px;
        }
    }

    .when {
        flex: 0 0 170px;
        font-size: 18px;
        color: $dk-accent;

        @media (max-width: $mobile-width) {
            flex-basis: auto;
        }
    }

    .label {
        font-size: 16px;
        line-height: 1.5;
        color: $dk-body;
    }

    .note {
        display: inline-block;
        margin-left: 6px;
        padding: 2px 10px;
        border-radius: $dk-radius-pill;
        font-size: 12px;
        font-weight: 600;
        color: $dk-accent;
        background: rgba(0, 224, 0, 0.1);
        border: 1px solid rgba(0, 224, 0, 0.35);
    }

    .tile {
        width: 72px;
        height: 72px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 22px;
        border-radius: 20px;
        background: rgba(0, 224, 0, 0.1);
        border: 1px solid rgba(0, 224, 0, 0.35);
        color: $dk-accent;
    }

    h2 {
        margin: 0 0 24px;
        font-size: 35px;
        font-weight: 600;
        color: $dk-text;

        @media (max-width: $mobile-width) {
            font-size: 28px;
        }
    }

    .deposit p {
        margin: 0;
        font-size: 17px;
        line-height: 1.8;
        letter-spacing: 0.4px;
        color: $dk-muted;
    }
</style>
