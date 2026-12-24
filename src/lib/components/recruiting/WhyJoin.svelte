<script lang="ts">
    const cards = [
        {
            title: "Make a meaningful impact",
            text: [{ t: "Help students " }, { t: "reach their goals", b: true }, { t: " and " }, { t: "find new passions", b: true }, { t: "." }],
        },
        {
            title: "Gain valuable experience",
            text: [{ t: "Build " }, { t: "teaching, communication & leadership", b: true }, { t: " skills." }],
        },
        {
            title: "Build your resume",
            text: [{ t: "Stand out to " }, { t: "employers and colleges", b: true }, { t: "." }],
        },
    ];
</script>

<section>
    <div class="inner">
        <h2>Grow while you help others grow</h2>
        <div class="grid">
            {#each cards as c}
                <div class="col">
                    <h3>{c.title}</h3>
                    <p>{#each c.text as s}{#if s.b}<strong>{s.t}</strong>{:else}{s.t}{/if}{/each}</p>
                </div>
            {/each}
        </div>
    </div>
</section>

<style lang="scss">
    section {
        @include section(88px);
        background: $surface-tint;
    }
    .inner {
        max-width: var(--content-max);
        margin: 0 auto;
    }
    h2 {
        @include section-title;
        margin-bottom: 40px;
    }
    .grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 32px;
        @media (max-width: $mobile-width) {
            grid-template-columns: 1fr;
        }
    }
    .col {
        border-top: 2px solid $ink;
        padding-top: 20px;
    }
    h3 {
        margin: 0 0 12px;
        font-size: 20px;
        font-weight: 800;
        color: $ink;
    }
    p {
        margin: 0;
        font-size: 16px;
        line-height: 1.65;
        color: $ink-muted;
    }
    strong {
        color: $ink;
        font-weight: 700;
    }
</style>
