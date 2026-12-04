<script lang="ts">
    export let classFormat: string | undefined = undefined;
</script>

<section>
    <div class="inner">
        <p class="eyebrow">Summer courses</p>
        <h1>Our courses</h1>
        <p class="lede">
            <strong class="hl">Discover your passion</strong> with courses built by instructors from
            <strong>top universities</strong>.
        </p>
        <p class="note">
            <svg width="22" height="22" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="128" cy="128" r="96" />
                <path d="M128,72v56l40,24" />
            </svg>
            {classFormat || "Small sized Zoom classes with recordings available for two months"}
        </p>
    </div>
</section>

<style lang="scss">
    section {
        background: radial-gradient(circle at 78% 30%, $surface-tint 0%, $surface 60%);
        overflow: hidden;
        @include section(72px, 64px);
    }
    .inner {
        max-width: 1240px;
        margin: 0 auto;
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
            font-size: 38px;
        }
    }
    .lede {
        margin: 0;
        max-width: 680px;
        font-size: 20px;
        line-height: 1.6;
        color: $ink-soft;
        @media (max-width: $mobile-width) {
            font-size: 17px;
        }
        strong {
            color: $ink;
            font-weight: 700;
        }
        .hl {
            color: #00a000;
        }
    }
    .note {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 28px 0 0;
        font-size: 15px;
        font-weight: 600;
        color: $ink-soft;
        svg {
            flex-shrink: 0;
            color: $green-text;
        }
    }
</style>
