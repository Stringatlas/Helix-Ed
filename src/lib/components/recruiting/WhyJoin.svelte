<script lang="ts">
    import { reveal } from "$lib/actions/reveal";

    const cards = [
        {
            title: "Make a meaningful impact",
            text: [{ t: "Help students " }, { t: "reach their goals", b: true }, { t: " and " }, { t: "find new passions", b: true }, { t: "." }],
            icon: '<path d="M128,216S24,160,24,94A54,54,0,0,1,128,73.2,54,54,0,0,1,232,94C232,160,128,216,128,216Z"/>',
        },
        {
            title: "Gain valuable experience",
            text: [{ t: "Build " }, { t: "teaching, communication & leadership", b: true }, { t: " skills." }],
            icon: '<polyline points="232 56 136 152 96 112 24 184"/><polyline points="232 120 232 56 168 56"/>',
        },
        {
            title: "Build your resume",
            text: [{ t: "Stand out to " }, { t: "employers and colleges", b: true }, { t: "." }],
            icon: '<rect x="40" y="32" width="176" height="192" rx="8"/><circle cx="128" cy="96" r="28"/><path d="M84,164a52,52,0,0,1,88,0"/>',
        },
    ];
</script>

<section>
    <div class="inner">
        <p class="eyebrow">Why join us</p>
        <h2>Grow while you help others grow</h2>
        <div class="grid">
            {#each cards as c, i}
                <div class="card" use:reveal={{ delay: i * 80 }}>
                    <div class="top">
                        <span class="icon">
                            <svg width="28" height="28" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{@html c.icon}</svg>
                        </span>
                        <h3>{c.title}</h3>
                    </div>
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
    .eyebrow {
        @include eyebrow;
    }
    h2 {
        @include section-title;
        margin-bottom: 40px;
    }
    .grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 20px;
        @media (max-width: $mobile-width) {
            grid-template-columns: 1fr;
        }
    }
    .card {
        @include card;
        border-color: #cfe3c9;
        padding: 32px;
        @media (max-width: $mobile-width) {
            padding: 24px;
        }
    }
    .top {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 16px;
    }
    .icon {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: 56px;
        height: 56px;
        border-radius: $radius-tile;
        background: $ink;
        color: $green-glow;
    }
    h3 {
        margin: 0;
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
