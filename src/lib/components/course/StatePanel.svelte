<!--
    Centered message panel used by the course "not found" and subject "not
    offered" states. Slots: default (headline), "body", "actions", "extra".
    Props: busy shows a spinner in place of the question-mark glyph.
-->
<script lang="ts">
    import CoursePageGlyph from "$lib/components/icons/CoursePageGlyph.svelte";
    export let busy = false;
</script>

<section>
    <div class="inner">
        <div class="badge">
            {#if busy}
                <span class="spinner" aria-hidden="true"></span>
            {:else}
                <CoursePageGlyph name="help" size={44} />
            {/if}
        </div>
        <h1><slot /></h1>
        <p class="body"><slot name="body" /></p>
        <div class="actions"><slot name="actions" /></div>
        <slot name="extra" />
    </div>
</section>

<style lang="scss">
    section {
        @include section(96px, 112px);
        background: radial-gradient(circle at 50% 0%, $surface-tint 0%, $surface 60%);
        min-height: calc(100vh / var(--zoom, 1) - $nav-height);
        box-sizing: border-box;
        @media (max-width: $mobile-width) {
            padding-top: 56px;
        }
    }
    .inner {
        max-width: 880px;
        margin: 0 auto;
        text-align: center;
        animation: rise 0.8s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .badge {
        width: 88px;
        height: 88px;
        margin: 0 auto 28px;
        border-radius: 26px;
        @include card(26px);
        color: $green-text;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 12px 32px rgba(4, 33, 12, 0.08);
    }
    .spinner {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 4px solid $surface-tint;
        border-top-color: $green-deep;
        animation: spin 0.9s linear infinite;
    }
    h1 {
        margin: 0 0 16px;
        font-size: 44px;
        line-height: 1.15;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: $ink;
        overflow-wrap: anywhere;
        @media (max-width: $mobile-width) {
            font-size: 30px;
        }
    }
    .body {
        margin: 0 auto 32px;
        max-width: 620px;
        font-size: 18px;
        line-height: 1.65;
        color: $ink-muted;
        overflow-wrap: anywhere;
        :global(strong) {
            color: $ink;
        }
        @media (max-width: $mobile-width) {
            font-size: 16px;
        }
    }
    .actions {
        display: flex;
        gap: 12px;
        justify-content: center;
        flex-wrap: wrap;
        :global(.primary) {
            @include cta(large);
            font-size: 17px;
            padding: 15px 30px;
        }
        :global(.ghost) {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            font-weight: 700;
            font-size: 17px;
            padding: 14px 26px;
            border-radius: $radius-pill;
            border: 1.5px solid $ink;
            color: $ink;
            background: rgba(4, 33, 12, 0.04);
            text-decoration: none;
            transition: background 0.2s ease, transform 0.2s ease;
            &:hover,
            &:focus-visible {
                background: rgba(4, 33, 12, 0.08);
                color: $ink;
                transform: translateY(-1px);
            }
        }
    }
    @keyframes rise {
        from { opacity: 0; transform: translateY(14px); }
        to { opacity: 1; transform: none; }
    }
    @keyframes spin {
        to { transform: rotate(360deg); }
    }
</style>
