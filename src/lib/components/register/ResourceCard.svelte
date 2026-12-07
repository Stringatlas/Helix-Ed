<script lang="ts">
    import Icon from "$lib/components/faq/Icon.svelte";
    import { newTabAttrs } from "$lib/util";

    export let icon: "doc" | "book" | "adduser" | "help";
    export let title: string;
    export let text: string;
    export let href: string;
    export let cta: string;
    /** Put the description on its own full-width line under the icon and title. */
    export let wide = false;
</script>

<div class="card" class:wide>
    <div class="tile"><Icon name={icon} size={26} /></div>
    <h3>{title}</h3>
    <p>{text}</p>
    <a class="cta" {href} {...newTabAttrs(href)}>{cta} <span class="arrow">→</span></a>
</div>

<style lang="scss">
    .card {
        @include dk-card;
        @include dk-lift(".tile :global(svg)", ".cta .arrow");
        padding: 22px 24px;
        display: grid;
        grid-template-columns: auto 1fr;
        column-gap: 16px;
        align-items: center;
    }

    .tile {
        grid-row: 1 / span 2;
        width: 52px;
        height: 52px;
        border-radius: 16px;
        background: rgba(0, 224, 0, 0.1);
        border: 1px solid rgba(0, 224, 0, 0.35);
        color: $dk-accent;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    }

    h3 {
        margin: 0;
        font-size: 22px;
        font-weight: 700;
        color: $dk-text;
        align-self: end;
    }

    p {
        grid-column: 2;
        margin: 2px 0 0;
        font-size: 15px;
        line-height: 1.5;
        color: $dk-muted;
        align-self: start;
    }

    .wide {
        .tile {
            grid-row: 1;
        }

        h3 {
            align-self: center;
        }

        p {
            grid-column: 1 / -1;
            margin-top: 12px;
        }
    }

    .cta {
        @include dk-cta;
        grid-column: 1 / -1;
        justify-self: start;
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
