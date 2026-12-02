<script lang="ts">
    import { currentEvent } from "$lib/stores/stores";
    import { reveal } from "$lib/actions/reveal";
    import LabTechniques from "$lib/components/icons/LabTechniques.svelte";
    import BuzzerRound from "$lib/components/icons/BuzzerRound.svelte";
    import RefundedDeposit from "$lib/components/icons/RefundedDeposit.svelte";
    import GuestSpeaker from "$lib/components/icons/GuestSpeaker.svelte";

    // `match` picks the schedule entry (if any) whose label corresponds to the workshop.
    const items = [
        {
            icon: LabTechniques,
            delay: -0.4,
            title: "Reading papers & lab techniques",
            text: "Interpreting the figures and data in scientific papers, and the laboratory techniques behind them.",
            match: /crash course/i,
            planned: false,
        },
        {
            icon: BuzzerRound,
            delay: -1.3,
            title: "How to play buzzer",
            text: "Rules, timing and strategy for the buzzer round.",
            match: /rules workshop/i,
            planned: false,
        },
        {
            icon: RefundedDeposit,
            delay: -2.2,
            title: "The business & investing side",
            text: "How investors evaluate biotech companies, from the underlying science to the financials and leadership.",
            match: null,
            planned: false,
        },
        {
            icon: GuestSpeaker,
            delay: -3.1,
            title: "FDA guest speaker",
            text: "Planned: an overview of how new therapies are reviewed and approved.",
            match: null,
            planned: true,
        },
    ];

    $: schedule = $currentEvent?.schedule ?? [];
    $: whenFor = (match: RegExp | null) =>
        match ? schedule.find((s) => s.label && match.test(s.label))?.when : undefined;
</script>

<section class="workshops">
    <h2>Learning beyond the competition</h2>
    <p class="sub">
        Optional workshops are open to every registered team and build skills that apply directly to the competition and beyond.
    </p>
    <ul class="grid">
        {#each items as item, i}
            {@const when = whenFor(item.match)}
            <li use:reveal={{ delay: i * 90 }}>
                <div class="tile" class:planned={item.planned}>
                    <svelte:component this={item.icon} size={38} delay={item.delay} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                {#if when}<p class="when">{when}</p>{/if}
            </li>
        {/each}
    </ul>
</section>

<style lang="scss">
    .workshops {
        @include dk-section(64px);
    }

    h2 {
        @include dk-section-title(center);
        margin-bottom: 16px;
    }

    .sub {
        max-width: 660px;
        margin: 0 auto 56px;
        text-align: center;
        font-size: 18px;
        line-height: 1.7;
        color: $dk-muted;

        @media (max-width: $mobile-width) {
            font-size: 16px;
            margin-bottom: 40px;
        }
    }

    .grid {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 48px;

        @media (max-width: 1100px) {
            grid-template-columns: repeat(2, 1fr);
        }

        @media (max-width: $mobile-width) {
            grid-template-columns: 1fr;
            gap: 36px;
        }
    }

    .tile {
        width: 72px;
        height: 72px;
        margin-bottom: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 20px;
        background: rgba(0, 224, 0, 0.1);
        border: 1px solid rgba(0, 224, 0, 0.35);
        color: $dk-accent;

        &.planned {
            background: rgba(0, 224, 0, 0.05);
            border: 1px dashed rgba(0, 224, 0, 0.5);
        }
    }

    h3 {
        margin: 0 0 12px;
        font-size: 20px;
        font-weight: 600;
        color: $dk-text;
    }

    p {
        margin: 0;
        line-height: 1.6;
        color: $dk-muted;
    }

    .when {
        margin-top: 12px;
        font-size: 14px;
        font-weight: 600;
        color: $dk-accent;
    }
</style>
