<script lang="ts">
    import { reveal } from "$lib/actions/reveal";
    export let applyUrl: string;
</script>

<section>
    <div class="band" use:reveal>
        <div class="copy">
            <h2>Ready to make a difference?</h2>
            <p>One short application covers every role. Tell us which positions interest you.</p>
            <p class="url">Apply here: <a href={applyUrl} target="_blank" rel="noopener noreferrer">{applyUrl}</a></p>
        </div>
        <a class="apply" href={applyUrl} target="_blank" rel="noopener noreferrer">Apply now <span class="arrow">→</span></a>
    </div>
</section>

<style lang="scss">
    section {
        @include section(96px);
    }
    .band {
        @include forest-surface(78% 40%);
        max-width: 1240px;
        margin: 0 auto;
        border-radius: 32px;
        padding: 56px;
        display: flex;
        flex-wrap: wrap;
        gap: 32px;
        align-items: center;
        justify-content: space-between;
        @media (max-width: $mobile-width) {
            padding: 32px 24px;
            border-radius: 24px;
        }
    }
    .copy {
        max-width: 640px;
    }
    h2 {
        margin: 0 0 12px;
        font-size: 38px;
        font-weight: 800;
        @media (max-width: $mobile-width) {
            font-size: 28px;
        }
    }
    p {
        margin: 0;
        font-size: 18px;
        line-height: 1.65;
        color: $border-nav;
    }
    .url {
        margin-top: 12px;
        font-size: 14px;
        word-break: break-all;
        a {
            color: $green-glow;
        }
    }
    .apply {
        @include cta(large);
        background: linear-gradient(135deg, #5dff6e 0%, #00e000 55%, #00c400 100%);
        color: #02140a;
        font-size: 20px;
        padding: 18px 40px;
        border: 2px solid #b6ffbf;
        &:hover,
        &:focus-visible {
            color: #02140a;
        }
    }
</style>
