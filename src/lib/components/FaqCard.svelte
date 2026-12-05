<script lang="ts">
    import Icon from "$lib/components/faq/Icon.svelte";

    export let question: string;
    export let answer: string;
    export let open = false;

    const uid = Math.random().toString(36).slice(2, 10);
    const answerId = `faq-answer-${uid}`;
    const buttonId = `faq-q-${uid}`;

    type Part = { text: string; href?: string };
    const urlRe = /(https?:\/\/[^\s]+?)([.,;:)]*)(?=\s|$)/g;

    function parts(line: string): Part[] {
        const out: Part[] = [];
        let last = 0;
        for (const m of line.matchAll(urlRe)) {
            const i = m.index ?? 0;
            if (i > last) out.push({ text: line.slice(last, i) });
            out.push({ text: m[1], href: m[1] });
            if (m[2]) out.push({ text: m[2] });
            last = i + m[0].length;
        }
        if (last < line.length) out.push({ text: line.slice(last) });
        return out;
    }

    // Answers arrive as plain text from Sanity. Lines starting with "-", "*" or a
    // bullet become the design's check-list; everything else stays a paragraph.
    $: lines = (answer ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    $: isList = lines.length > 1 && lines.every((l) => /^[-*•]\s+/.test(l));
    $: items = lines.map((l) => l.replace(/^[-*•]\s+/, ""));
</script>

<div class="faq" class:open>
    <h3>
        <button id={buttonId} type="button" aria-expanded={open} aria-controls={answerId} on:click={() => (open = !open)}>
            <span class="q">{question}</span>
            <span class="chev" aria-hidden="true"><Icon name="chevron" size={22} stroke={22} /></span>
        </button>
    </h3>
    <div class="panel" id={answerId} role="region" aria-labelledby={buttonId} hidden={!open}>
        {#if isList}
            <ul>
                {#each items as item}
                    <li>
                        <span class="tick"><Icon name="check" size={18} stroke={28} /></span>
                        <span>{#each parts(item) as p}{#if p.href}<a href={p.href}>{p.text}</a>{:else}{p.text}{/if}{/each}</span>
                    </li>
                {/each}
            </ul>
        {:else}
            {#each lines as line}
                <p>{#each parts(line) as p}{#if p.href}<a href={p.href}>{p.text}</a>{:else}{p.text}{/if}{/each}</p>
            {/each}
        {/if}
    </div>
</div>

<style lang="scss">
    .faq {
        @include dk-card;
        border-radius: 18px;
        transition: background 0.2s ease, border-color 0.2s ease;

        &.open {
            background: rgba(2, 16, 7, 0.85);
            border-color: rgba(60, 255, 90, 0.55);
        }
    }

    h3 {
        margin: 0;
    }

    button {
        display: flex;
        align-items: center;
        gap: 16px;
        width: 100%;
        min-height: 44px;
        padding: 22px 24px;
        background: none;
        border: 0;
        border-radius: 18px;
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: pointer;

        &:hover .q {
            color: $dk-accent;
        }

        &:focus-visible {
            outline: 3px solid $dk-accent;
            outline-offset: -3px;
        }

        @media (max-width: $mobile-width) {
            padding: 18px 16px;
            gap: 12px;
        }
    }

    .q {
        flex: 1;
        font-size: 18px;
        font-weight: 600;
        line-height: 1.4;
        color: $dk-text;
        transition: color 0.2s ease;

        @media (max-width: $mobile-width) {
            font-size: 16px;
        }
    }

    .chev {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: 1px solid rgba(60, 255, 90, 0.45);
        color: $dk-accent;
        transition: transform 0.25s ease;
    }

    .open .chev {
        transform: rotate(180deg);
    }

    .panel {
        padding: 0 24px 24px;
        max-width: 820px;
        font-size: 16px;
        color: $dk-muted;

        @media (max-width: $mobile-width) {
            padding: 0 16px 20px;
        }

        &[hidden] {
            display: none;
        }
    }

    p {
        margin: 0 0 10px;
        line-height: 1.75;

        &:last-child {
            margin-bottom: 0;
        }
    }

    a {
        color: $dk-accent;
        text-decoration: underline;
        overflow-wrap: anywhere;
    }

    ul {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
        line-height: 1.5;
    }

    li {
        display: flex;
        gap: 12px;
        align-items: flex-start;
    }

    .tick {
        flex: 0 0 26px;
        height: 26px;
        margin-top: 1px;
        border-radius: 8px;
        background: rgba(60, 255, 90, 0.12);
        color: $dk-accent;
        display: flex;
        align-items: center;
        justify-content: center;
    }
</style>
