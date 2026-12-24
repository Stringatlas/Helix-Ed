<script lang="ts">
    /** One practice question. Multiple choice is answered by clicking; the rest reveal. */
    import { createEventDispatcher } from "svelte";
    import type { Part } from "$lib/practice";

    export let label: string;
    export let part: Part;

    const dispatch = createEventDispatcher<{ answered: boolean }>();
    let open = false;
    let picked: string | null = null;

    $: right = part.choices?.find((c) => c.letter === part.a);
    $: answer = right ? `${right.letter}) ${right.text}` : part.a;

    function choose(letter: string) {
        if (open) return;
        picked = letter;
        open = true;
        dispatch("answered", letter === part.a);
    }
</script>

<div class="part">
    <p class="label">{label}</p>
    <p class="q">{part.q}</p>
    {#if part.choices}
        <div class="choices" role="group" aria-label="Choices">
            {#each part.choices as c}
                <button
                    type="button"
                    class:on={open && c.letter === part.a}
                    class:wrong={open && picked === c.letter && c.letter !== part.a}
                    aria-disabled={open}
                    on:click={() => choose(c.letter)}
                ><strong>{c.letter})</strong> {c.text}</button>
            {/each}
        </div>
    {/if}
    {#if !open}
        <button type="button" class="show" on:click={() => (open = true)}>Show answer</button>
    {/if}
    <div class="answer" hidden={!open} aria-live="polite">
        <p class="a">{#if picked}{picked === part.a ? "Correct. " : "Not quite. "}{/if}{answer}{#if part.accept?.length}&nbsp;<span>(also accept: {part.accept.join(", ")})</span>{/if}</p>
        <p>{part.why}</p>
    </div>
</div>

<style lang="scss">
    p {
        margin: 0;
    }

    .label {
        margin-bottom: 6px;
        font-size: 15px;
        font-weight: 600;
        color: $dk-accent;
    }

    .q {
        margin-bottom: 14px;
        font-size: 18px;
        font-weight: 600;
        line-height: 1.45;
        color: $dk-text;
    }

    .choices {
        display: grid;
        gap: 8px;
        margin-bottom: 6px;

        button {
            @include case-choice;

            & {
                text-align: left;
                font-weight: 500;
                line-height: 1.4;
            }
        }

        [aria-disabled="true"] {
            cursor: default;
        }

        .wrong {
            background: rgba(255, 107, 107, 0.16);
            border-color: #ff8a8a;
        }
    }

    .show {
        min-height: 44px;
        padding: 0;
        font: inherit;
        font-size: 16px;
        font-weight: 600;
        color: $dk-accent;
        background: none;
        border: 0;
        text-decoration: underline;
        text-underline-offset: 3px;
        cursor: pointer;

        &:focus-visible {
            outline: 3px solid $dk-text;
            outline-offset: 2px;
        }
    }

    .answer {
        padding-top: 10px;
        font-size: 16px;
        line-height: 1.6;

        .a {
            margin-bottom: 4px;
            font-weight: 700;
            color: $dk-text;
        }

        span {
            font-weight: 500;
        }
    }
</style>
