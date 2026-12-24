<script lang="ts">
    import { newTabAttrs } from "$lib/util";

    export let title: string;
    export let text: string;
    export let href: string;
    export let cta: string;
</script>

<div class="card">
    <h3>{title}</h3>
    <p>{text}</p>
    <a class="cta" {href} {...newTabAttrs(href)}>{cta}</a>
</div>

<style lang="scss">
    .card {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        padding-top: 18px;
        border-top: 1px solid $dk-card-border;
    }

    h3 {
        margin: 0;
        font-size: 22px;
        font-weight: 700;
        color: $dk-text;
    }

    p {
        margin: 6px 0 0;
        font-size: 15px;
        line-height: 1.5;
        color: $dk-muted;
    }

    .cta {
        @include dk-cta;
        margin-top: 14px;
        gap: 12px;
        font-size: 16px;
        padding: 11px 22px;

        &:focus-visible {
            outline: 3px solid $dk-text;
            outline-offset: 3px;
        }
    }
</style>
