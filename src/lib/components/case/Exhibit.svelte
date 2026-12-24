<script lang="ts">
    /** A numbered case exhibit: the figure, one question, and a worked answer to open. */
    import { reveal } from "$lib/actions/reveal";
    import Icon from "$lib/components/faq/Icon.svelte";

    export let n: number;
    export let title: string;
    export let question: string;
    export let answer: string;
</script>

<article class="exhibit" use:reveal>
    <p class="n">Exhibit {n}</p>
    <h3>{title}</h3>
    <div class="figure"><slot /></div>
    <details>
        <summary>
            <span>{question}</span>
            <span class="chev" aria-hidden="true"><Icon name="chevron" size={16} stroke={24} /></span>
        </summary>
        <p>{answer}</p>
    </details>
</article>

<style lang="scss">
    .exhibit {
        @include dk-card;
        display: flex;
        flex-direction: column;
        min-width: 0;
        padding: 28px 32px 12px;
        box-shadow: 0 8px 24px rgba(1, 14, 5, 0.35);

        @media (max-width: $mobile-width) {
            padding: 22px 20px 8px;
        }
    }

    .n {
        margin: 0 0 4px;
        font-size: 15px;
        font-weight: 600;
        color: $dk-accent;
    }

    h3 {
        margin: 0 0 20px;
        font-size: 22px;
        line-height: 1.3;
        font-weight: 700;
        color: $dk-text;
    }

    .figure {
        flex: 1;
        min-width: 0;
    }

    details {
        margin-top: 20px;
        border-top: 1px solid $dk-card-border;
    }

    summary {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        min-height: 44px;
        padding: 14px 0;
        font-size: 17px;
        font-weight: 600;
        line-height: 1.4;
        color: $dk-text;
        cursor: pointer;
        list-style: none;

        &::-webkit-details-marker {
            display: none;
        }

        &:hover {
            color: $dk-accent;
        }

        &:focus-visible {
            outline: 3px solid $dk-accent;
            outline-offset: 2px;
        }
    }

    .chev {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: 26px;
        height: 26px;
        border: 1px solid rgba(60, 255, 90, 0.45);
        border-radius: 50%;
        color: $dk-accent;
        transition: transform 0.25s ease;
    }

    details[open] .chev {
        transform: rotate(180deg);
    }

    details p {
        margin: 0 0 18px;
        font-size: 16px;
        line-height: 1.6;
        color: $dk-muted;
    }
</style>
