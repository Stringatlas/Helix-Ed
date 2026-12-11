<!--
    Team member card. Photo on top, name and school under it, a DNA strip down
    the right edge. Hover or focus reveals the role tag and a bio teaser; click
    or Enter flips to the full bio. All fields come from a Sanity instructor.
-->
<script lang="ts">
    import { createEventDispatcher } from "svelte";
    import type { Instructor } from "$lib/types";
    import { capitalizeFirstLetter } from "$lib/util";
    import SubjectBackArt from "./SubjectBackArt.svelte";

    export let person: Instructor;

    let flipped = false;
    // Fired just before the card flips, while the old layout is still on screen,
    // so the team grid can measure positions and animate the reflow.
    const dispatch = createEventDispatcher<{ willtoggle: HTMLElement }>();
    let card: HTMLDivElement;

    // Mascots (Timmy): no school or role line, just the tag and blurb.
    $: mascot = person.role === "Mascot";
    $: schoolLabel = person.schoolShort?.trim() || person.school;
    $: subjClass = subjectClass(person.subjects?.[0]);
    // Every role title the person holds, comma-separated; nobody gets a default role.
    // Teaching roles keep their subjects in front, e.g. "Biology Instructor, Web Developer".
    $: subjectsLabel = (person.subjects ?? []).map(capitalizeFirstLetter).join(", ");
    $: roleLabel = mascot
        ? ""
        : (person.roles ?? [])
              .map((r) => {
                  if (r.title !== "Teacher" && r.title !== "TA") return r.title;
                  return [subjectsLabel, r.title === "Teacher" ? "Instructor" : "TA"].filter(Boolean).join(" ");
              })
              .join(", ");
    $: teaches = person.role === "Teacher" || person.role === "TA";
    $: tag = person.additionalRole?.trim();
    // Sanity's CDN resizes on the fly; cards never show more than ~600px wide.
    $: photo = person.imageUrl ? `${person.imageUrl}?w=640&auto=format&fit=max` : undefined;
    $: initials = person.name
        .split(/\s+/)
        .map((p) => p[0])
        .slice(0, 2)
        .join("");

    function subjectClass(subject?: string): "bio" | "chem" | "physics" | "math" | "econ" | "cs" {
        const s = (subject ?? "").toLowerCase();
        if (s.includes("chem")) return "chem";
        if (s.includes("phys")) return "physics";
        if (s.includes("math") || s.includes("calc") || s.includes("stat")) return "math";
        if (s.includes("econ")) return "econ";
        if (s.includes("comput") || s === "cs") return "cs";
        return "bio";
    }

    function toggle() {
        dispatch("willtoggle", card);
        flipped = !flipped;
    }
    function onKey(e: KeyboardEvent) {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle();
        }
    }
</script>

<div
    bind:this={card}
    class="pc"
    class:flipped
    role="button"
    tabindex="0"
    aria-pressed={flipped}
    aria-label="{person.name}: {flipped ? 'hide' : 'show'} full bio"
    on:click={toggle}
    on:keydown={onKey}
>
    <div class="inner">
        <div class="face front">
            {#if photo}
                <img class="photo" src={photo} alt={person.image?.alt ?? person.name} loading="lazy" width="320" height="440" />
            {:else}
                <div class="photo placeholder" aria-hidden="true">{initials}</div>
            {/if}
            <div class="panel">
                <div class="head">
                    <h4>{person.name}</h4>
                    {#if schoolLabel && !mascot}
                        <p class="sch">
                            <span aria-hidden="true">
                                <svg width="13" height="13" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"
                                    ><polygon points="8 96 128 32 248 96 128 160 8 96" /><path d="M56 121.6V176c0 8 32 32 72 32s72-24 72-32v-54.4" /><line x1="248" y1="96" x2="248" y2="168" /></svg
                                >
                            </span><span class="sch-text">{schoolLabel}</span>
                        </p>
                    {:else if roleLabel}
                        <p class="sch"><span class="sch-text">{roleLabel}</span></p>
                    {/if}
                </div>
                {#if tag || person.bio}
                    <div class="more">
                        <div>
                            <div class="pad">
                                {#if tag}<p class="tag">{tag}</p>{/if}
                                {#if person.bio}
                                    <p class="blurb">
                                        <span class="bt">{person.bio}</span>
                                        <span class="go" aria-hidden="true"
                                            ><svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"
                                                ><line x1="48" y1="128" x2="200" y2="128" /><polyline points="144 72 200 128 144 184" /></svg
                                            ></span
                                        >
                                    </p>
                                {/if}
                            </div>
                        </div>
                    </div>
                {/if}
                <span class="dna" aria-hidden="true"></span>
            </div>
        </div>
        <div class="face back subj-{subjClass}">
            <div class="paper" aria-hidden="true"></div>
            <SubjectBackArt kind={subjClass} />
            <div class="who">
                {#if photo}<img src={photo} alt="" loading="lazy" />{/if}
                <div>
                    <h4>{person.name}</h4>
                    <p class="role">{tag || roleLabel}</p>
                </div>
            </div>
            {#if person.bio || teaches}<p class="full">{person.bio || "Bio coming soon."}</p>{/if}
        </div>
    </div>
</div>

<style lang="scss">
    $dna: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2060%20200%22%20fill%3D%22none%22%20stroke%3D%22%232f7a3f%22%20stroke-width%3D%222.4%22%20stroke-linecap%3D%22round%22%3E%3Cpath%20d%3D%22M10%200%20C10%2025%2050%2025%2050%2050%20S10%2075%2010%20100%20S50%20125%2050%20150%20S10%20175%2010%20200%22/%3E%3Cpath%20d%3D%22M50%200%20C50%2025%2010%2025%2010%2050%20S50%2075%2050%20100%20S10%20125%2010%20150%20S50%20175%2050%20200%22/%3E%3Cline%20x1%3D%2217%22%20y1%3D%2212%22%20x2%3D%2243%22%20y2%3D%2212%22/%3E%3Cline%20x1%3D%2217%22%20y1%3D%2238%22%20x2%3D%2243%22%20y2%3D%2238%22/%3E%3Cline%20x1%3D%2217%22%20y1%3D%2262%22%20x2%3D%2243%22%20y2%3D%2262%22/%3E%3Cline%20x1%3D%2217%22%20y1%3D%2288%22%20x2%3D%2243%22%20y2%3D%2288%22/%3E%3Cline%20x1%3D%2217%22%20y1%3D%22112%22%20x2%3D%2243%22%20y2%3D%22112%22/%3E%3Cline%20x1%3D%2217%22%20y1%3D%22138%22%20x2%3D%2243%22%20y2%3D%22138%22/%3E%3Cline%20x1%3D%2217%22%20y1%3D%22162%22%20x2%3D%2243%22%20y2%3D%22162%22/%3E%3Cline%20x1%3D%2217%22%20y1%3D%22188%22%20x2%3D%2243%22%20y2%3D%22188%22/%3E%3C/svg%3E");
    $dot: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2214%22%20height%3D%2214%22%3E%3Ccircle%20cx%3D%222%22%20cy%3D%222%22%20r%3D%221.1%22%20fill%3D%22%236d8f64%22/%3E%3C/svg%3E");

    .pc {
        position: relative;
        height: 298px;
        perspective: 1400px;
        border-radius: 15px;
        outline-offset: 4px;
        cursor: pointer;
        transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        // Flipped cards take two grid slots; the cards after them move along
        // (TeamSection animates the move).
        &.flipped {
            grid-column: span 2;
        }
        &:hover,
        &:focus-visible {
            transform: translateY(-3px);
        }
    }
    .inner {
        position: relative;
        height: 100%;
        transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
        transform-style: preserve-3d;
    }
    .flipped .inner {
        transform: rotateY(180deg);
    }
    .face {
        position: absolute;
        inset: 0;
        border-radius: 15px;
        overflow: hidden;
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
    }
    .front {
        background: #fff;
        border: 1px solid #d9e6d5;
        box-sizing: border-box;
        transition: box-shadow 0.35s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .pc:hover .front,
    .pc:focus-visible .front {
        box-shadow: 0 12px 26px rgba(4, 33, 12, 0.12);
    }
    .photo {
        position: absolute;
        left: 0;
        right: 0;
        top: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 50% 25%;
        display: block;
        transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .placeholder {
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(160deg, $surface-tint, #cfe3c9);
        color: $ink-faint;
        font-size: 40px;
        font-weight: 800;
        letter-spacing: 0.04em;
    }
    .pc:hover .photo,
    .pc:focus-visible .photo {
        transform: translateY(-23px);
    }
    .panel {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        min-height: 66px;
        box-sizing: border-box;
        background: #fff;
        padding: 13px 13px;
        border-radius: 12px 12px 0 0;
        box-shadow: 0 -8px 18px rgba(4, 33, 12, 0.08);
    }
    .head {
        padding-right: 22px;
    }
    // DNA strip down the right edge; shortens while the details are open.
    .dna {
        position: absolute;
        top: 13px;
        bottom: 13px;
        right: 9px;
        width: 13px;
        background: $dna repeat-y center top / 13px 44px;
        pointer-events: none;
        transition: bottom 0.55s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .pc:hover .dna,
    .pc:focus-visible .dna {
        bottom: 40px;
    }
    h4 {
        margin: 0 0 3px;
        font-size: 15.6px;
        font-weight: 800;
        line-height: 1.25;
        color: $ink;
    }
    .sch {
        margin: 0;
        font-size: 11.5px;
        color: #46604c;
        display: flex;
        gap: 4px;
        align-items: center;
        > span:first-child {
            display: flex;
            flex-shrink: 0;
            color: #5b7262;
        }
    }
    .more {
        display: grid;
        grid-template-rows: 0fr;
        transition: grid-template-rows 0.55s cubic-bezier(0.22, 1, 0.36, 1);
        > div {
            overflow: clip;
            overflow-clip-margin: 10px;
            min-height: 0;
        }
    }
    .pad {
        padding-top: 8px;
        opacity: 0;
        transform: translateY(8px);
        transition: opacity 0.35s ease, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .pc:hover .more,
    .pc:focus-visible .more {
        grid-template-rows: 1fr;
    }
    .pc:hover .pad,
    .pc:focus-visible .pad {
        opacity: 1;
        transform: none;
        transition-delay: 0.12s;
    }
    .tag {
        margin: 0 22px 0 0;
        display: inline-block;
        padding: 2px 8px;
        border-radius: $radius-pill;
        background: #e3f2dd;
        font-size: 10.5px;
        font-weight: 700;
        color: #14532d;
    }
    .blurb {
        margin: 6px 0 0;
        padding: 0 3px 3px 0;
        display: flex;
        align-items: flex-end;
        gap: 6px;
        color: #3a5240;
    }
    .bt {
        flex: 1;
        min-width: 0;
        font-size: 10.3px;
        line-height: 1.45;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
    .go {
        flex: 0 0 auto;
        display: inline-flex;
        color: #008a00;
        padding: 4px;
        margin-bottom: -1px;
        border-radius: 999px;
        transition: background 0.2s ease;
        svg {
            width: 14px;
            height: 14px;
        }
    }
    .panel:hover .go {
        background: rgba(0, 138, 0, 0.1);
    }
    .pc:hover .go svg,
    .pc:focus-visible .go svg {
        animation: nudge 1.4s ease-in-out infinite;
    }
    @keyframes nudge {
        0%,
        100% {
            transform: translateX(0);
        }
        50% {
            transform: translateX(3px);
        }
    }

    $grid: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2216%22%20height%3D%2216%22%3E%3Cpath%20d%3D%22M16%200H0V16%22%20fill%3D%22none%22%20stroke%3D%22%236d8f64%22%20stroke-width%3D%22.7%22/%3E%3C/svg%3E");
    $hex: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2224%22%20height%3D%2241.6%22%20viewBox%3D%220%200%2024%2041.6%22%3E%3Cpath%20d%3D%22M12%200l12%206.9v13.9L12%2027.7%200%2020.8V6.9zM12%2027.7v13.9%22%20fill%3D%22none%22%20stroke%3D%22%236d8f64%22%20stroke-width%3D%22.7%22/%3E%3C/svg%3E");
    $cell: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20160%20160%22%20fill%3D%22none%22%20stroke%3D%22%232f7a3f%22%20stroke-width%3D%222%22%3E%3Cellipse%20cx%3D%2296%22%20cy%3D%2270%22%20rx%3D%2246%22%20ry%3D%2238%22/%3E%3Cellipse%20cx%3D%22102%22%20cy%3D%2274%22%20rx%3D%2214%22%20ry%3D%2211%22/%3E%3Ccircle%20cx%3D%2274%22%20cy%3D%2256%22%20r%3D%224%22/%3E%3Ccircle%20cx%3D%22120%22%20cy%3D%2254%22%20r%3D%223%22/%3E%3Ccircle%20cx%3D%2280%22%20cy%3D%2292%22%20r%3D%223%22/%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%22128%22%20r%3D%2216%22/%3E%3Ccircle%20cx%3D%2233%22%20cy%3D%22125%22%20r%3D%225%22/%3E%3Ccircle%20cx%3D%22140%22%20cy%3D%22132%22%20r%3D%229%22/%3E%3C/svg%3E");

    .back {
        transform: rotateY(180deg);
        background: #d8efca;
        border: 1px solid #bbdba8;
        color: #3f5245;
        padding: 15px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        &.subj-chem {
            background: #cff0e0;
            border-color: #a8dec4;
        }
        &.subj-physics {
            background: #e5e0f5;
            border-color: #d2c9eb;
        }
        &.subj-math {
            background: #c6eced;
            border-color: #9dddde;
        }
        &.subj-econ {
            background: #f5dfd1;
            border-color: #ecc7b0;
        }
        &.subj-cs {
            background: #fcdcea;
            border-color: #f4c2d8;
        }
        > * {
            position: relative;
            z-index: 1;
        }
    }
    // Biology: the cell sketch in the bottom-right corner.
    .back.subj-bio::after {
        content: "";
        position: absolute;
        right: -26px;
        bottom: -30px;
        width: 150px;
        height: 150px;
        background: $cell no-repeat center / contain;
        opacity: 0.4;
        pointer-events: none;
    }
    // Graph paper (physics, cs) and hex paper (chem) instead of dots.
    .back.subj-physics > .paper,
    .back.subj-cs > .paper {
        background: $grid;
        background-size: 16px 16px;
        opacity: 0.45;
    }
    .back.subj-chem > .paper {
        background: $hex;
        background-size: 24px 41.6px;
        opacity: 0.5;
    }
    // Dot paper, strongest at the bottom and gone halfway up.
    .back > .paper {
        position: absolute;
        inset: 0;
        z-index: 0;
        background: $dot;
        opacity: 0.6;
        pointer-events: none;
        -webkit-mask-image: linear-gradient(to top, #000 0%, transparent 50%);
        mask-image: linear-gradient(to top, #000 0%, transparent 50%);
    }
    .who {
        display: flex;
        align-items: center;
        gap: 9px;
        margin-bottom: 10px;
        img {
            width: 33px;
            height: 33px;
            border-radius: 50%;
            object-fit: cover;
            object-position: 50% 20%;
            border: 2px solid #fff;
        }
        h4 {
            margin: 0 0 2px;
        }
    }
    .role {
        margin: 0;
        font-size: 11px;
        font-weight: 700;
        color: #00760a;
    }
    .full {
        margin: 0;
        font-size: 12px;
        line-height: 1.55;
        color: #3f5245;
        overflow: auto;
    }

    // Touch devices have no hover: always show the details.
    @media (hover: none) {
        .more {
            grid-template-rows: 1fr;
        }
        .pad {
            opacity: 1;
            transform: none;
        }
        .photo {
            transform: translateY(-23px);
        }
        .dna {
            bottom: 40px;
        }
    }

    // Phones: two per row, so the card stretches to its column.
    @media (max-width: $mobile-width) {
        .pc {
            height: 300px;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .pc,
        .inner,
        .photo,
        .more,
        .pad,
        .dna,
        .go svg {
            transition: none;
            animation: none;
        }
        .pc:hover {
            transform: none;
        }
    }
</style>
