<script lang="ts">
    const cards = [
        {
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
            title: "Beyond the classroom",
            text: [{ t: "From foundational courses to a real biology competition, students see where science can take them." }],
        },
        {
            title: "By students, for students",
            text: [{ t: "HelixEd started in high school as friends teaching friends, and it still runs on volunteers who want more kids in STEM." }],
        },
    ];
</script>

<section id="why">
    <div class="inner">
        <h2>Helping kids turn curiosity into a future in STEM</h2>
        <div class="grid">
            {#each cards as c}
                <div class="col">
                    <h3>{c.title}</h3>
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
    h2 {
        @include section-title;
        margin-bottom: 44px;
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
