<script lang="ts">
    import { reveal } from "$lib/actions/reveal";
</script>

<section id="partners">
    <div class="band" use:reveal>
        <div class="copy">
            <p class="eyebrow">Partnerships</p>
            <h2>Working with Math for Real</h2>
            <p class="text">We partner with organizations that share our goal of making strong STEM education available to more students.</p>
        </div>
        <a class="logo" href="https://math-for-real.org" target="_blank" rel="noopener noreferrer">
            <img src="/math_for_real_logo.webp" alt="Math for Real logo" height="96" />
            <span>math-for-real.org ↗</span>
        </a>
    </div>
</section>

<style lang="scss">
    section {
        @include section(80px);
    }
    .band {
        @include card($radius-card + 2px);
        max-width: var(--content-max);
        margin: 0 auto;
        display: flex;
        flex-wrap: wrap;
        gap: 40px;
        align-items: center;
        justify-content: space-between;
        padding: 40px 48px;
        @media (max-width: $mobile-width) {
            padding: 28px 22px;
            gap: 24px;
        }
    }
    .copy {
        flex: 1 1 420px;
    }
    .eyebrow {
        @include eyebrow;
    }
    h2 {
        margin: 0 0 10px;
        font-size: 30px;
        font-weight: 800;
        color: $ink;
        @media (max-width: $mobile-width) {
            font-size: 24px;
        }
    }
    .text {
        margin: 0;
        font-size: 17px;
        line-height: 1.65;
        color: $ink-muted;
    }
    .logo {
        @include lift;
        display: flex;
        align-items: center;
        gap: 18px;
        padding: 18px 24px;
        border: 1px solid $border-soft;
        border-radius: 20px;
        text-decoration: none;
        font-weight: 700;
        color: $ink;
        img {
            height: 96px;
            width: auto;
        }
    }
</style>
