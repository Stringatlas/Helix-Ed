<script lang="ts">
    import { reveal } from "$lib/actions/reveal";
    import GraduationCap from "$lib/components/icons/GraduationCap.svelte";
    import Lightbulb from "$lib/components/icons/Lightbulb.svelte";
    import Rocket from "$lib/components/icons/Rocket.svelte";

    const cards = [
        {
            icon: GraduationCap,
            title: "Taught by university students",
            text: [
                { t: "Mostly " },
                { t: "pre-med UC Berkeley", tone: "ink" },
                { t: " students who " },
                { t: "remember being in your shoes", tone: "green" },
                { t: "." },
            ],
        },
        {
            icon: Lightbulb,
            title: "Beyond the classroom",
            text: [{ t: "From foundational courses to a real biology competition, students see where science can take them." }],
        },
        {
            icon: Rocket,
            title: "By students, for students",
            text: [{ t: "HelixEd started in high school as friends teaching friends, and it still runs on volunteers who want more kids in STEM." }],
        },
    ];
</script>

<section id="why">
    <div class="inner">
        <p class="eyebrow">Why HelixEd</p>
        <h2>Helping kids turn curiosity into a future in STEM</h2>
        <div class="grid">
            {#each cards as c, i}
                <div class="card" use:reveal={{ delay: i * 80 }}>
                    <div class="top">
                        <span class="icon"><svelte:component this={c.icon} size={30} /></span>
                        <h3>{c.title}</h3>
                    </div>
                    <p>{#each c.text as seg}{#if seg.tone}<strong class={seg.tone}>{seg.t}</strong>{:else}{seg.t}{/if}{/each}</p>
                </div>
            {/each}
        </div>
    </div>
</section>

<style lang="scss">
    section {
        @include section;
        background: $surface-tint;
    }
    .inner {
        max-width: var(--content-max);
        margin: 0 auto;
    }
    .eyebrow {
        @include eyebrow;
        margin: 0 0 10px;
    }
    h2 {
        @include section-title;
        margin-bottom: 44px;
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
        line-height: 1.6;
        color: $ink-muted;
    }
    strong {
        font-weight: 700;
    }
    .ink {
        color: $ink;
    }
    .green {
        color: #00a000;
    }
</style>
