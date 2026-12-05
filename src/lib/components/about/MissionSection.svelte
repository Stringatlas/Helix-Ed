<script lang="ts">
    import { reveal } from "$lib/actions/reveal";
    import classroom from "$lib/images/about/classroom-mission.jpg";

    const points = [
        { lead: "Bridge the gap", rest: " in school resources", tone: "ink" },
        { lead: "Help students transition smoothly", rest: " between middle school, high school and college", tone: "ink" },
        { lead: "Room to dig deep", rest: " into what they love", tone: "ink" },
        { pre: "Instructors from ", lead: "top universities", rest: " across the US", tone: "green" },
    ];
</script>

<section id="mission">
    <div class="inner">
        <img src={classroom} alt="Students learning together in a classroom" width="560" height="373" loading="lazy" use:reveal />
        <div class="copy" use:reveal={{ delay: 80 }}>
            <p class="eyebrow">Our mission</p>
            <h2>Bringing academic excellence to every student</h2>
            <ul>
                {#each points as p}
                    <li>
                        <span class="tick" aria-hidden="true">
                            <svg width="18" height="18" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"><polyline points="40 144 96 200 224 72" /></svg>
                        </span>
                        <span>{p.pre ?? ""}<strong class={p.tone}>{p.lead}</strong>{p.rest}</span>
                    </li>
                {/each}
            </ul>
        </div>
    </div>
</section>

<style lang="scss">
    section {
        @include section(88px);
    }
    .inner {
        max-width: var(--content-max);
        margin: 0 auto;
        display: flex;
        flex-wrap: wrap;
        gap: 56px;
        align-items: center;
        @media (max-width: $mobile-width) {
            gap: 32px;
        }
    }
    img {
        flex: 1 1 420px;
        min-width: 0;
        width: 100%;
        max-width: 560px;
        height: auto;
        aspect-ratio: 3 / 2;
        object-fit: cover;
        border-radius: $radius-panel;
        box-shadow: 0 18px 40px rgba(4, 33, 12, 0.12);
    }
    .copy {
        flex: 1 1 420px;
        min-width: 0;
    }
    .eyebrow {
        @include eyebrow;
    }
    h2 {
        @include section-title;
        font-size: 38px;
        margin-bottom: 18px;
        @media (max-width: $mobile-width) {
            font-size: 30px;
        }
    }
    ul {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 12px;
        font-size: 17px;
        line-height: 1.5;
        color: $ink-muted;
    }
    li {
        display: flex;
        gap: 12px;
        align-items: flex-start;
    }
    .tick {
        flex: 0 0 26px;
        height: 26px;
        border-radius: 8px;
        background: #dcfce7;
        color: $green-deep;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-top: 1px;
    }
    strong {
        font-weight: 700;
        &.ink {
            color: $ink;
        }
        &.green {
            color: #00a000;
        }
    }
</style>
