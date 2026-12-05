<script lang="ts">
    export let note: string | undefined = undefined;
</script>

<section>
    <div class="inner">
        <p class="eyebrow">Summer courses</p>
        <h1>Our courses</h1>
        <p class="lede">
            <strong class="hl">Discover your passion</strong> with courses built by instructors from
            <strong>top universities</strong>.
        </p>
        {#if note}
            <p class="note">
                <svg width="22" height="22" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M200,224H56a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8h96l56,56V216A8,8,0,0,1,200,224Z" />
                    <polyline points="152 32 152 88 208 88" />
                    <line x1="96" y1="136" x2="160" y2="136" />
                    <line x1="96" y1="168" x2="160" y2="168" />
                </svg>
                {note}
            </p>
        {/if}
    </div>
</section>

<style lang="scss">
    section {
        background: radial-gradient(circle at 78% 30%, $surface-tint 0%, $surface 60%);
        overflow: hidden;
        @include section(72px, 64px);
    }
    .inner {
        max-width: var(--content-max);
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
