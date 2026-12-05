<script lang="ts">
    import { reveal } from "$lib/actions/reveal";

    type Role = { title: string; tag: string; dark?: boolean; text: { t: string; b?: boolean; g?: boolean }[]; icon: string[] };

    const roles: Role[] = [
        {
            title: "Instructors",
            tag: "College students",
            text: [{ t: "Teach a subject you love", b: true }, { t: " and inspire the next generation." }],
            icon: ['<rect x="32" y="48" width="192" height="136" rx="8"/>', '<line x1="128" y1="184" x2="128" y2="224"/>', '<line x1="96" y1="224" x2="160" y2="224"/>'],
        },
        {
            title: "Teaching Assistants (TAs)",
            tag: "High school students",
            text: [{ t: "Get " }, { t: "real teaching experience", b: true }, { t: " while deepening what you know." }],
            icon: ['<polygon points="8 96 128 32 248 96 128 160 8 96"/>', '<polyline points="192 240 192 128 128 96"/>', '<path d="M224,113.1v54.6a8,8,0,0,1-2,5.4C210.8,185.7,178.9,216,128,216s-82.8-30.3-94-42.9a8,8,0,0,1-2-5.4V113.1"/>'],
        },
        {
            title: "Social Media Managers",
            tag: "Marketing & design",
            text: [{ t: "Marketing & design", b: true }, { t: " for our Instagram, Facebook and LinkedIn." }],
            icon: ['<path d="M200,160a40,40,0,0,0,0-80H160v80Z"/>', '<path d="M160,80H64a40,40,0,0,0,0,80h96"/>', '<path d="M160,80V200a8,8,0,0,0,3.6,6.7l11,7.3a8,8,0,0,0,12.2-4.7L200,160"/>'],
        },
        {
            title: "BioBrawl Moderators",
            tag: "High school & college",
            dark: true,
            text: [{ t: "Help run a " }, { t: "fast-paced competition", b: true }, { t: " and earn " }, { t: "volunteer hours", g: true }, { t: "." }],
            icon: ['<rect x="60" y="44" width="88" height="56" rx="8" transform="rotate(45 104 72)"/>', '<line x1="140" y1="108" x2="220" y2="188"/>', '<line x1="32" y1="224" x2="128" y2="224"/>'],
        },
    ];
</script>

<section id="positions">
    <div class="inner">
        <p class="eyebrow">Open positions</p>
        <h2>Find your role</h2>
        <div class="grid">
            {#each roles as r, i}
                <article class="card" use:reveal={{ delay: (i % 2) * 80 }}>
                    <div class="row">
                        <span class="icon" class:dark={r.dark}>
                            <svg width="28" height="28" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{@html r.icon.join("")}</svg>
                        </span>
                        <span class="tag">{r.tag}</span>
                    </div>
                    <h3>{r.title}</h3>
                    <p>{#each r.text as s}{#if s.b}<strong>{s.t}</strong>{:else if s.g}<strong class="g">{s.t}</strong>{:else}{s.t}{/if}{/each}</p>
                </article>
            {/each}
        </div>
    </div>
</section>

<style lang="scss">
    section {
        @include section(72px);
        scroll-margin-top: $nav-height;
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
        margin-bottom: 36px;
    }
    .grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 20px;
        @media (max-width: $mobile-width) {
            grid-template-columns: 1fr;
        }
    }
    .card {
        @include card(24px);
        @include lift;
        padding: 32px;
        display: flex;
        flex-direction: column;
        gap: 14px;
        @media (max-width: $mobile-width) {
            padding: 24px;
        }
    }
    .row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
    }
    .icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 56px;
        height: 56px;
        border-radius: $radius-tile;
        background: $surface-tint;
        color: #007a00;
        &.dark {
            background: $ink;
            color: $green-glow;
        }
    }
    .tag {
        padding: 6px 12px;
        border-radius: $radius-pill;
        background: #f2f7f0;
        border: 1px solid $border-soft;
        font-size: 13px;
        font-weight: 700;
        color: $ink-soft;
        text-align: right;
    }
    h3 {
        margin: 0;
        font-size: 23px;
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
    strong.g {
        color: #00a000;
    }
</style>
