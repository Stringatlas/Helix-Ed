<script lang="ts">
    import { tick } from "svelte";
    import { reveal } from "$lib/actions/reveal";
    import type { BiobrawlRole, Instructor } from "$lib/types";
    import TeamCard from "./TeamCard.svelte";

    export let instructors: Instructor[] = [];

    type Tab = "lead" | "inst" | "ta" | "bb" | "past";
    let active: Tab = "lead";

    const byOrder = (list: Instructor[]) => [...list].sort((a, b) => (a.sortOrder || 999) - (b.sortOrder || 999));

    const isMascot = (i: Instructor) => i.role === "Mascot";
    // Current people: not a mascot, not a past member.
    $: current = instructors.filter((i) => !isMascot(i) && !i.pastMember);
    $: mascots = instructors.filter((i) => isMascot(i) && !i.pastMember);

    // Mascots (Timmy) sit at the end of Leadership.
    $: leadership = [...byOrder(current.filter((i) => i.officer)), ...byOrder(mascots)];
    $: teaching = byOrder(current.filter((i) => i.role === "Teacher" && !i.officer));
    $: assistants = byOrder(current.filter((i) => i.role === "TA"));
    // BioBrawl tab: people grouped by their editable BioBrawl roles. Legacy fallback:
    // teamGroups "biobrawlCommittee" with no roles lands in a "BioBrawl Committee" group
    // (merged into a real role of that exact title when one exists).
    const LEGACY_TITLE = "BioBrawl Committee";
    $: bbGroups = buildBbGroups(current);
    $: committee = byOrder(current.filter((i) => i.biobrawlRoles?.length || i.teamGroups?.includes("biobrawlCommittee")));

    function buildBbGroups(people: Instructor[]) {
        const map = new Map<string, { role: BiobrawlRole; people: Instructor[] }>();
        for (const p of people) {
            for (const r of p.biobrawlRoles ?? []) {
                if (!r?._id) continue;
                if (!map.has(r._id)) map.set(r._id, { role: r, people: [] });
                map.get(r._id)!.people.push(p);
            }
        }
        const legacy = people.filter((p) => !p.biobrawlRoles?.length && p.teamGroups?.includes("biobrawlCommittee"));
        if (legacy.length) {
            const existing = [...map.values()].find((g) => g.role.title === LEGACY_TITLE);
            if (existing) existing.people.push(...legacy);
            else map.set("legacy-committee", { role: { _id: "legacy-committee", title: LEGACY_TITLE }, people: legacy });
        }
        return [...map.values()]
            .sort((a, b) => (a.role.sortOrder ?? 999) - (b.role.sortOrder ?? 999) || a.role.title.localeCompare(b.role.title))
            .map((g) => ({ id: g.role._id, title: g.role.title, people: byOrder(g.people) }));
    }
    $: past = byOrder(instructors.filter((i) => !isMascot(i) && i.pastMember));
    $: groups = {
        lead: { label: "Leadership", people: leadership },
        inst: { label: "Instructors", people: teaching },
        ta: { label: "TAs", people: assistants },
        bb: { label: "BioBrawl", people: committee },
        past: { label: "Past Members", people: past },
    } as Record<Tab, { label: string; people: Instructor[] }>;
    $: loaded = instructors.length > 0;

    // The first three tabs always show; BioBrawl Committee and Past Members only when they have people.
    $: tabs = (["lead", "inst", "ta", "bb", "past"] as Tab[]).filter((t) => t === "lead" || t === "inst" || t === "ta" || groups[t].people.length > 0);
    $: if (!tabs.includes(active)) active = "lead";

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

        <div class="tabs" role="tablist" aria-label="Team groups">
            {#each tabs as t}
                <button type="button" role="tab" id="tab-{t}" aria-selected={active === t} aria-controls="panel-{t}" class="tab" class:on={active === t} on:click={() => (active = t)}>
                    {groups[t].label}
                </button>
            {/each}
        </div>

        {#each tabs as t}
            {#if active === t}
                <div class="scroll" role="tabpanel" id="panel-{t}" aria-labelledby="tab-{t}">
                    {#if t === "bb" && bbGroups.length}
                        {#each bbGroups as g (g.id)}
                            <h3 class="role-head">{g.title}</h3>
                            <div class="grid">
                                {#each g.people as person (person.name)}
                                    <TeamCard {person} on:willtoggle={animateReflow} />
                                {/each}
                            </div>
                        {/each}
                    {:else if groups[t].people.length}
                        <div class="grid">
                            {#each groups[t].people as person (person.name)}
                                <TeamCard {person} on:willtoggle={animateReflow} />
                            {/each}
                        </div>
                    {:else}
                        <p class="empty">{loaded ? "Nobody to show here yet." : "Loading our team..."}</p>
                    {/if}
                </div>
            {/if}
        {/each}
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
    .role-head {
        @include eyebrow;
        margin: 28px 0 14px;
        &:first-child {
            margin-top: 0;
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
