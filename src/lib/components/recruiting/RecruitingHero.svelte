<script lang="ts">
    export let applyUrl: string;
</script>

<section>
    <div class="inner">
        <div class="copy">
            <p class="eyebrow">Recruiting</p>
            <h1>Join our team and <span class="g">make a difference</span></h1>
            <p class="lead">
                <strong>Instructors</strong>, <strong>TAs</strong>, <strong>social media managers</strong> and <strong>BioBrawl moderators</strong>. Find your role.
            </p>
            <div class="actions">
                <a class="apply" href={applyUrl} target="_blank" rel="noopener noreferrer">Apply now <span class="arrow">→</span></a>
                <a class="ghost" href="#positions">See open positions</a>
            </div>
        </div>
    </div>
</section>

<style lang="scss">
    section {
        @include section(72px, 64px);
        background: radial-gradient(circle at 78% 30%, $surface-tint 0%, $surface 60%);
        overflow: hidden;
    }
    .inner {
        max-width: var(--content-max);
        margin: 0 auto;
    }
    .copy {
        max-width: 760px;
    }
    .eyebrow {
        @include eyebrow;
    }
    h1 {
        margin: 0 0 20px;
        font-size: 52px;
        line-height: 1.08;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: $ink;
        @media (max-width: $mobile-width) {
            font-size: 36px;
        }
    }
    .g,
    strong {
        color: #00a000;
        font-weight: inherit;
    }
    strong {
        font-weight: 700;
    }
    .lead {
        margin: 0;
        font-size: 20px;
        line-height: 1.6;
        color: $ink-soft;
        max-width: 680px;
        @media (max-width: $mobile-width) {
            font-size: 18px;
        }
    }
    .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 14px;
        margin-top: 32px;
    }
    .apply {
        @include cta(large);
    }
    .ghost {
        display: inline-flex;
        align-items: center;
        font-size: 17px;
        font-weight: 700;
        padding: 14px 26px;
        border-radius: $radius-pill;
        border: 1.5px solid $ink;
        color: $ink;
        background: rgba(4, 33, 12, 0.04);
        text-decoration: none;
        transition: background 0.2s ease, transform 0.2s ease;
        &:hover,
        &:focus-visible {
            color: $ink;
            background: rgba(4, 33, 12, 0.08);
            transform: translateY(-1px);
        }
    }
</style>
