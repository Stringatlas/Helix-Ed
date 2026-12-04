<script lang="ts">
    import { reveal } from "$lib/actions/reveal";
    import type { Instructor } from "$lib/types";
    import { instructors, officers, tas, teachers } from "$lib/stores/stores";
    import TeamCard from "./TeamCard.svelte";

    type Tab = "lead" | "inst" | "ta";
    let active: Tab = "lead";

    const byOrder = (list: Instructor[]) => [...list].sort((a, b) => (a.sortOrder || 999) - (b.sortOrder || 999));

    $: leadership = byOrder($officers);
    $: teaching = byOrder($teachers.filter((i) => !i.officer));
    $: assistants = byOrder($tas);
    $: groups = {
        lead: { label: "Leadership", people: leadership },
        inst: { label: "Instructors", people: teaching },
        ta: { label: "TAs", people: assistants },
    } as Record<Tab, { label: string; people: Instructor[] }>;
    $: loaded = $instructors.length > 0;

    const tabs: Tab[] = ["lead", "inst", "ta"];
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
                    {#if groups[t].people.length}
                        <div class="grid">
                            {#each groups[t].people as person (person.name)}
                                <TeamCard {person} />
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
        max-width: 1240px;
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
    // About 1.7 rows of cards are visible; the rest scrolls.
    .scroll {
        max-height: 896px;
        overflow-y: auto;
        padding: 6px;
        margin: -6px;
        scrollbar-width: thin;
        scrollbar-color: #9fd8ae transparent;
        overscroll-behavior: contain;
        @media (max-width: $mobile-width) {
            max-height: 720px;
        }
    }
    .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(270px, 100%), 1fr));
        gap: 18px;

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
