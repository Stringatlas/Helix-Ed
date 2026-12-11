<script lang="ts">
    import { tick } from "svelte";
    import { reveal } from "$lib/actions/reveal";
    import type { Instructor } from "$lib/types";
    import TeamCard from "./TeamCard.svelte";

    export let instructors: Instructor[] = [];

    // Single-select filter: "lead", "past" or "role:<lowercased title>". No chip
    // selected ("") shows everyone; clicking the selected chip clears it.
    let active = "";

    const bySort = (a: Instructor, b: Instructor) => (a.sortOrder || 999) - (b.sortOrder || 999);
    const isMascot = (i: Instructor) => i.role === "Mascot";
    const titleKey = (t: string) => t.trim().toLowerCase();
    const label = (t: string) => (t === "Teacher" ? "Instructor" : t);

    // Missing orgs (pre-backfill) keeps the old behaviour; [] means on neither site.
    $: onSite = instructors.filter((i) => !i.orgs || i.orgs.includes("helixed"));
    $: current = onSite.filter((i) => !i.pastMember);
    $: past = onSite.filter((i) => i.pastMember).sort(bySort);
    // Officers first, then everyone else, mascots last; each band by sortOrder.
    $: everyone = [
        ...current.filter((i) => i.officer && !isMascot(i)).sort(bySort),
        ...current.filter((i) => !i.officer && !isMascot(i)).sort(bySort),
        ...current.filter(isMascot).sort(bySort),
    ];

    // One chip per role title that has a current person, deduped by title.
    $: roleChips = (() => {
        const map = new Map<string, { key: string; title: string; sortOrder: number }>();
        for (const p of current) {
            for (const r of p.roles ?? []) {
                const key = titleKey(r.title);
                const order = r.sortOrder ?? 999;
                const seen = map.get(key);
                if (!seen) map.set(key, { key, title: r.title, sortOrder: order });
                else if (order < seen.sortOrder) seen.sortOrder = order;
            }
        }
        return [...map.values()].sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title));
    })();

    $: chips = [
        { id: "lead", label: "Leadership" },
        ...roleChips.map((c) => ({ id: `role:${c.key}`, label: label(c.title) })),
        ...(past.length ? [{ id: "past", label: "Past Members" }] : []),
    ];
    $: if (active && !chips.some((c) => c.id === active)) active = "";

    $: shown =
        active === "past"
            ? past
            : active === "lead"
              ? everyone.filter((i) => i.officer)
              : active.startsWith("role:")
                ? everyone.filter((i) => (i.roles ?? []).some((r) => `role:${titleKey(r.title)}` === active))
                : everyone;
    $: loaded = instructors.length > 0;

    // A flipped card spans two grid slots, so it widens to the right and the cards
    // after it shift along (wrapping to the next row). FLIP animation: measure
    // every card before and after the change, then animate from old to new.
    const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
    const DURATION = 550;

    async function animateReflow(e: CustomEvent<HTMLElement>) {
        const grid = e.detail.parentElement;
        if (!grid || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const cards = [...grid.children] as HTMLElement[];
        cards.forEach((c) => c.getAnimations().forEach((a) => a.finish()));
        const before = new Map(cards.map((c) => [c, c.getBoundingClientRect()]));
        await tick();
        for (const c of cards) {
            const a = before.get(c)!;
            const b = c.getBoundingClientRect();
            const dx = a.left - b.left;
            const dy = a.top - b.top;
            const resized = Math.abs(a.width - b.width) > 1;
            if (!dx && !dy && !resized) continue;
            const from: Keyframe = { transform: `translate(${dx}px, ${dy}px)` };
            const to: Keyframe = { transform: "translate(0, 0)" };
            if (resized) {
                from.width = `${a.width}px`;
                to.width = `${b.width}px`;
            }
            c.animate([from, to], { duration: DURATION, easing: EASE });
        }
    }
</script>


<section id="team">
    <div class="inner" use:reveal>
        <p class="eyebrow">Our team</p>
        <h2>Meet our team :)</h2>

        <div class="tabs" role="group" aria-label="Filter team">
            {#each chips as c (c.id)}
                <button type="button" class="tab" class:on={active === c.id} aria-pressed={active === c.id} on:click={() => (active = active === c.id ? "" : c.id)}>
                    {c.label}
                </button>
            {/each}
        </div>

        <div class="scroll">
            {#if shown.length}
                <div class="grid">
                    {#each shown as person (person.name)}
                        <TeamCard {person} on:willtoggle={animateReflow} />
                    {/each}
                </div>
            {:else}
                <p class="empty">{loaded ? "Nobody to show here yet." : "Loading our team..."}</p>
            {/if}
        </div>
    </div>
</section>

<style lang="scss">
    section {
        @include section(88px);
        background: $surface-tint;
        scroll-margin-top: $nav-height;
    }
    .inner {
        max-width: var(--content-max);
        margin: 0 auto;
    }
    .eyebrow {
        @include eyebrow;
    }
    h2 {
        @include section-title;
        font-size: 40px;
        margin-bottom: 44px;
        @media (max-width: $mobile-width) {
            font-size: 30px;
            margin-bottom: 28px;
        }
    }
    .tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 28px;
    }
    .tab {
        font: inherit;
        font-weight: 600;
        font-size: 15px;
        min-height: 44px;
        padding: 0 18px;
        border-radius: $radius-pill;
        border: 1px solid $border-nav;
        background: #fff;
        color: $ink;
        cursor: pointer;
        transition: background 0.2s ease;
        &:hover {
            background: #f3f8f1;
        }
        &.on {
            background: $ink;
            border-color: $ink;
            color: #fff;
        }
    }
    // About 1.7 rows of cards are visible on a laptop; taller windows show more rows.
    .scroll {
        max-height: clamp(520px, calc(100vh - 380px), 960px);
        overflow-y: auto;
        padding: 6px;
        margin: -6px;
        scrollbar-width: thin;
        scrollbar-color: #9fd8ae transparent;
        overscroll-behavior: contain;
        @media (max-width: $mobile-width) {
            max-height: 640px;
        }
    }
    .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(196px, 1fr));
        // If a card in the last column widens, it moves to the next row and a
        // later card fills the gap it leaves, so no row ends with a hole.
        grid-auto-flow: row dense;
        gap: 12px;

        // Two per row on phones, so one portrait doesn't fill the screen.
        @media (max-width: $mobile-width) {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
        }
    }
    .empty {
        margin: 0;
        padding: 48px 24px;
        text-align: center;
        background: #fff;
        border: 1px dashed $border-nav;
        border-radius: $radius-card;
        color: $ink-faint;
        font-size: 16px;
    }
</style>
