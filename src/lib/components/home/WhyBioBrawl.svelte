<script lang="ts">
    import { reveal } from "$lib/actions/reveal";
    import KnowIt from "$lib/components/icons/KnowIt.svelte";
    import Lightbulb from "$lib/components/icons/Lightbulb.svelte";
    import InvestmentCase from "$lib/components/icons/InvestmentCase.svelte";

    const steps = [
        {
            n: 1,
            icon: KnowIt,
            title: "Know it",
            text: "A solid command of core biology is the basis for interpreting experiments and research.",
        },
        {
            n: 2,
            icon: Lightbulb,
            title: "Apply it",
            text: "Buzzer questions emphasize applying concepts to unfamiliar problems rather than recalling isolated facts.",
        },
        {
            n: 3,
            icon: InvestmentCase,
            title: "Make the case",
            text: "Evaluate a real biotech company as an investment, weighing its science, business model, financials and leadership.",
        },
    ];
</script>

<section id="why">
    <div class="inner">
        <p class="eyebrow">Why BioBrawl</p>
        <h2>Preparing the next generation of scientists</h2>
        <p class="intro">
            A strong foundation in biology matters, and so does the ability to apply it. BioBrawl is designed to develop both, along with the business perspective that brings new science to patients.
        </p>
        <div class="grid">
            {#each steps as step, i}
                <div class="card" use:reveal={{ delay: i * 80 }}>
                    <div class="head">
                        <div class="tile">
                            <svelte:component this={step.icon} size={30} />
                        </div>
                        <span class="num" aria-hidden="true">{step.n}</span>
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                </div>
            {/each}
        </div>
    </div>
</section>

<style lang="scss">
    section {
        @include dk-section;
    }

    .inner {
        max-width: 1240px;
        margin: 0 auto;
    }

    .eyebrow {
        @include dk-eyebrow;
    }

    h2 {
        @include dk-section-title;

        & {
            margin-bottom: 16px;
        }
    }

    .intro {
        margin: 0 0 44px;
        font-size: 18px;
        line-height: 1.65;
        color: $dk-muted;
        max-width: 720px;
    }

    .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
        gap: 22px;
    }

    .card {
        @include dk-card;
        @include dk-lift;

        & {
            padding: 32px;
        }

        @media (max-width: $mobile-width) {
            padding: 24px;
        }
    }

    .head {
        display: flex;
        align-items: center;
        gap: 14px;
        margin-bottom: 18px;
    }

    .tile {
        width: 56px;
        height: 56px;
        border-radius: 16px;
        background: rgba(0, 224, 0, 0.1);
        border: 1px solid rgba(0, 224, 0, 0.35);
        color: $dk-accent;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .num {
        font-size: 40px;
        font-weight: 700;
        color: rgba(60, 255, 90, 0.35);
    }

    h3 {
        margin: 0 0 10px;
        font-size: 24px;
        font-weight: 700;
        color: $dk-text;
    }

    .card p {
        margin: 0;
        font-size: 16px;
        line-height: 1.65;
        color: $dk-muted;
    }
</style>
