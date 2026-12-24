<script lang="ts">
    const steps = [
        {
            title: "Know it",
            text: "A solid command of core biology is the basis for interpreting experiments and research.",
        },
        {
            title: "Apply it",
            text: "Buzzer questions emphasize applying concepts to unfamiliar problems rather than recalling isolated facts.",
        },
        {
            title: "Make the case",
            text: "Evaluate a real biotech company as an investment, weighing its science, business model, financials and leadership.",
        },
    ];
</script>

<section id="why">
    <div class="inner">
        <h2>Preparing the next generation of scientists</h2>
        <p class="intro">Three skills <strong>every scientist</strong> needs.</p>
        <div class="grid">
            {#each steps as step}
                <div class="card">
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
        max-width: var(--content-max);
        margin: 0 auto;
    }

    h2 {
        @include dk-section-title;

        & {
            margin-bottom: 16px;
        }
    }

    .intro {
        margin: 0 0 44px;
        font-size: 19px;
        line-height: 1.55;
        color: $dk-muted;
        max-width: 720px;

        strong {
            color: $dk-accent;
            font-weight: 700;
        }
    }

    .grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 32px;

        @media (max-width: $mobile-width) {
            grid-template-columns: minmax(0, 1fr);
        }
    }

    .card {
        padding-top: 20px;
        border-top: 2px solid $dk-accent;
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
