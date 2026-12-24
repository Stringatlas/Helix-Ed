<!--
    HelixEd home hero: typed headline + a 3D blastocyst whose cells are our
    programs. A cell opens into its nucleus (chromosomes = units), and a
    chromosome dives down to its DNA (topics). Content lives in
    $lib/blastocyst/content.ts, the 3D scene in $lib/blastocyst/scene.js.

    Performance notes
    - three.js and the scene load after the rest of the page. Until then, and for
      good where WebGL is missing, a still image of the same view holds the
      place, so nothing shifts.
    - It draws only while on screen. Under prefers-reduced-motion the cells
      don't drift and the camera cuts instead of flying.
-->
<script lang="ts">
    import { onMount, onDestroy, tick } from "svelte";
    import { PROGRAMS, WORDS, inBiobrawlSeason } from "$lib/blastocyst/content";
    import type { Blastocyst, HeroState } from "$lib/blastocyst/scene";
    import { BIOBRAWL_PROMO } from "$lib/util";

    /** Subjects with a page this season (Sanity); the others link to the course list. */
    export let featuredSubjects: string[] = [];

    // ---- Seasonal buttons --------------------------------------------------
    // Computed at render time, so the prerendered HTML reflects the build date
    // and the client corrects it on hydration if the season has changed since.
    const biobrawlSeason = inBiobrawlSeason(new Date());

    // ---- Typed headline ----------------------------------------------------
    const START_WORD = WORDS.indexOf("scientists");
    let typed = WORDS[START_WORD]; // SSR / reduced-motion value
    let typeTimer: ReturnType<typeof setTimeout> | undefined;

    function startTyping() {
        let word = START_WORD;
        let deleting = true;
        const step = () => {
            const full = WORDS[word];
            if (!deleting && typed.length < full.length) {
                typed = full.substring(0, typed.length + 1);
            } else if (!deleting) {
                typeTimer = setTimeout(() => {
                    deleting = true;
                    step();
                }, 1000);
                return;
            } else if (typed.length > 0) {
                typed = full.substring(0, typed.length - 1);
            } else {
                deleting = false;
                word = (word + 1) % WORDS.length;
            }
            typeTimer = setTimeout(step, deleting ? 50 : 100);
        };
        // Hold the full first word briefly before deleting it.
        typeTimer = setTimeout(step, 1600);
    }

    // ---- 3D scene --------------------------------------------------------------
    let stage: HTMLElement;
    let canvas: HTMLCanvasElement;
    let labels: HTMLElement;
    let tip: HTMLElement;
    let heading: HTMLElement;

    let scene: Blastocyst | null = null;
    let ready = false;
    let failed = false;
    let gone = false;
    let queued = -1; // "Look inside" pressed before the scene finished loading
    let visible = false;
    let canHover = true;
    let io: IntersectionObserver | undefined;

    let view: HeroState = {
        level: 0,
        busy: false,
        program: 3, // Biology, until something is hovered
        unit: 0,
        scale: ["Blastocyst", "one cell per program"],
    };
    $: program = PROGRAMS[view.program];
    $: unit = program.units[view.unit];
    $: subject = program.name.toLowerCase();
    $: more =
        program.group === "BioBrawl"
            ? { href: BIOBRAWL_PROMO.url, text: "About the BioBrawl competition" }
            : featuredSubjects.some((s) => s.toLowerCase() === subject)
              ? { href: `/subjects/${subject}`, text: `See the ${subject} course` }
              : { href: "/enroll", text: "See all summer courses" };

    function lookInside() {
        if (scene) scene.openProgram(view.program);
        else {
            queued = view.program;
            load();
        }
    }

    // The control that was pressed disappears as the view changes. For keyboard
    // users, put focus on the new card's heading instead of losing it.
    let refocus = false;
    function onState(s: HeroState) {
        const arrived = view.busy && !s.busy;
        view = s;
        if (arrived && refocus) {
            refocus = false;
            tick().then(() => heading?.focus({ preventScroll: true }));
        }
    }
    // A click with detail 0 came from the keyboard or a screen reader.
    function noteKeyboard(e: MouseEvent) {
        if (e.detail === 0 && (e.target as HTMLElement).closest("button")) refocus = true;
    }

    // The scene is the heaviest download on the page, so it waits until
    // everything else has loaded and painted, or until someone reaches for it.
    let started = false;
    let loadTimer: ReturnType<typeof setTimeout> | undefined;
    function loadSoon() {
        loadTimer = setTimeout(load, 1000);
    }

    async function load() {
        if (started || gone) return;
        started = true;
        try {
            const { createBlastocyst } = await import("$lib/blastocyst/scene.js");
            if (gone) return;
            scene = await createBlastocyst({
                canvas,
                labels,
                tip,
                programs: PROGRAMS,
                reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
                onState,
                onLost: () => {
                    scene = null;
                    ready = false;
                    failed = true;
                    view = { ...view, level: 0, busy: false };
                },
                cancelled: () => gone,
            });
            if (!scene) return;
            ready = true;
            scene.setActive(visible);
            if (queued >= 0) scene.openProgram(queued);
        } catch (e) {
            // No WebGL, or the chunk didn't load: the still image stays.
            failed = true;
            console.warn("Hero 3D unavailable", e);
        }
    }

    onMount(() => {
        canHover = window.matchMedia("(hover: hover)").matches;
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) startTyping();

        io = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            scene?.setActive(visible);
        });
        io.observe(stage);

        if (document.readyState === "complete") loadSoon();
        else window.addEventListener("load", loadSoon, { once: true });
    });

    onDestroy(() => {
        gone = true;
        clearTimeout(typeTimer);
        clearTimeout(loadTimer);
        if (typeof window !== "undefined") window.removeEventListener("load", loadSoon);
        io?.disconnect();
        scene?.destroy();
        scene = null;
    });
</script>

<section class="hero">
    <div class="inner">
        <div class="hero-text">
            <h1>
                <span class="nowrap">Empowering future</span><br />
                <!-- Drawn by CSS, so the heading's text is only the full sentence below. -->
                <span class="typed nowrap" data-word={typed} aria-hidden="true"><span class="caret" /></span>
                <span class="sr-only">scientists, engineers, doctors and innovators</span>
            </h1>
            <p class="lede">
                <strong>Online summer science courses</strong> and the <strong>BioBrawl</strong> biology competition, run by
                <strong class="ink">university students</strong> for grades 6–12.
            </p>
            <div class="hero-btns">
                {#if biobrawlSeason}
                    <a href="#biobrawl" class="btn-primary dark">Explore BioBrawl <span class="arrow">→</span></a>
                    <a href="#courses" class="btn-ghost green">About summer courses</a>
                {:else}
                    <a href="#courses" class="btn-primary">Explore summer courses <span class="arrow">→</span></a>
                    <a href="#biobrawl" class="btn-ghost">About BioBrawl</a>
                {/if}
            </div>
        </div>

        <div class="cells">
            <!-- svelte-ignore a11y-click-events-have-key-events a11y-no-static-element-interactions -->
            <div class="stage" class:ready bind:this={stage} style="--g: {program.col}" on:click={noteKeyboard} on:pointerenter={load}>
                <picture>
                    <source media="(max-width: 700px)" srcset="/images/blastocyst-small.webp" />
                    <img
                        class="still"
                        src="/images/blastocyst.webp"
                        width="720"
                        height="720"
                        alt="Nine cells pressed together inside a clear shell, one for each HelixEd program"
                        fetchpriority="high"
                    />
                </picture>
                <canvas bind:this={canvas} aria-hidden="true" />
                <div class="labels" bind:this={labels} />

                {#if view.level > 0}
                    <div class="scale" aria-hidden="true"><b>{view.scale[0]}</b><span>{view.scale[1]}</span></div>

                    {#if !view.busy}
                        <nav class="crumbs" aria-label="Zoom level">
                            <button type="button" on:click={() => scene?.backTo(0)}>← Cells</button>
                            {#if view.level === 2}
                                <button type="button" on:click={() => scene?.backTo(1)}>{program.name}</button>
                            {/if}
                            <b>{view.level === 2 ? unit.name : program.name}</b>
                        </nav>
                    {/if}
                {/if}

                <div class="card" class:away={view.busy && view.level !== 0}>
                    {#if view.level === 0}
                        <p class="kind">{program.group}</p>
                        <h2 bind:this={heading} tabindex="-1">{program.name}</h2>
                        <p>{program.desc}</p>
                        <p>
                            Inside are <b>{program.units.length} chromosomes</b>, one per
                            {program.group === "BioBrawl" ? "part" : "unit"}.
                        </p>
                        {#if !failed}
                            <button type="button" class="go" on:click={lookInside}>
                                Look inside <span aria-hidden="true">→</span>
                            </button>
                        {/if}
                    {:else if view.level === 1}
                        <p class="kind">{program.group}</p>
                        <h2 bind:this={heading} tabindex="-1">{program.name}</h2>
                        <p>Pick a chromosome to zoom down to its DNA.</p>
                        <div class="units">
                            {#each program.units as u, i}
                                <button
                                    type="button"
                                    on:click={() => scene?.openUnit(i)}
                                    on:mouseenter={() => scene?.hoverUnit(i)}
                                    on:mouseleave={() => scene?.hoverUnit(-1)}
                                    on:focus={() => scene?.hoverUnit(i)}
                                    on:blur={() => scene?.hoverUnit(-1)}>{u.name}</button
                                >
                            {/each}
                        </div>
                    {:else}
                        <p class="kind">{program.name}, {view.unit + 1} of {program.units.length}</p>
                        <h2 bind:this={heading} tabindex="-1">{unit.name}</h2>
                        <ol>
                            {#each unit.topics as t}<li>{t}</li>{/each}
                        </ol>
                    {/if}
                    {#if view.level > 0 && program.group === "Summer course"}
                        <p class="note">From a recent syllabus. Topics may change.</p>
                    {/if}
                    <a class="more" href={more.href}>{more.text}</a>
                </div>

                {#if ready}
                    <p class="hint" aria-hidden="true">
                        {#if view.busy}&nbsp;{:else if view.level === 0}{canHover ? "Click" : "Tap"} a cell to look inside{:else if view.level === 1}{canHover
                                ? "Click"
                                : "Tap"} a chromosome to zoom in{:else if canHover}Hover the DNA to unzip it{/if}
                    </p>
                {/if}
                <div class="tip" bind:this={tip} aria-hidden="true" />
            </div>
        </div>
    </div>
</section>

<style lang="scss">
    .hero {
        padding: 56px 4% 72px;
        overflow: hidden;
        background: radial-gradient(circle at 72% 45%, $surface-tint 0%, $surface 62%);
        color: $ink;
    }

    .inner {
        max-width: var(--wide-max);
        margin: 0 auto;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 28px;
    }

    .hero-text {
        flex: 1 1 420px;
        min-width: 0;
        max-width: 504px;
    }

    h1 {
        font-size: 48px;
        line-height: 1.1;
        font-weight: 800;
        letter-spacing: -0.02em;
        margin: 0 0 24px;
    }

    .nowrap {
        white-space: nowrap;
    }

    .typed {
        // Design's #00a000: 3.2:1 on the hero background, passing AA for large text.
        color: #00a000;

        &::before {
            content: attr(data-word);
        }
    }

    .caret {
        display: inline-block;
        width: 3px;
        height: 1em;
        margin-left: 3px;
        vertical-align: -0.12em;
        background: $green-deep;
    }

    @media (prefers-reduced-motion: no-preference) {
        .caret {
            animation: blink 0.7s step-end infinite;
        }
    }

    @keyframes blink {
        from, to { background: transparent; }
        50% { background: $green-deep; }
    }

    .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
    }

    .lede {
        font-size: 21px;
        line-height: 1.55;
        color: $ink-soft;
        margin: 0 0 36px;
        max-width: 560px;

        strong {
            font-weight: 700;
            color: #00a000;

            &.ink {
                color: $ink;
            }
        }
    }

    .hero-btns {
        display: flex;
        gap: 14px;
        flex-wrap: wrap;
        align-items: center;
    }

    .btn-primary {
        @include cta(large);

        &.dark {
            @include cta-dark(large);
        }
    }

    .btn-ghost {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        font-weight: 700;
        padding: 15px 28px;
        border-radius: $radius-pill;
        border: 1.5px solid $ink;
        color: $ink;
        background: rgba(4, 33, 12, 0.04);
        text-decoration: none;
        transition: background 0.2s ease;

        &:hover {
            background: rgba(4, 33, 12, 0.08);
        }

        &.green {
            border-color: #4ade80;
            color: #15803d;
            background: rgba(74, 222, 128, 0.1);

            &:hover {
                background: rgba(74, 222, 128, 0.18);
            }
        }
    }

    // ---- Blastocyst ----
    .cells {
        flex: 1 1 788px;
        min-width: 0;
        container-type: inline-size;
    }

    .stage {
        position: relative;
        height: 640px;
    }

    // The still is placed by the scene's own camera numbers (fieldPose in
    // scene.js), so the 3D view fades in exactly on top of it: 300px on the
    // right is kept clear for the card.
    .still {
        position: absolute;
        left: calc(50% - 150px);
        top: 50%;
        width: min(640px, 100% - 300px);
        height: auto;
        transform: translate(-50%, -50%);
        transition: opacity 0.4s ease;
    }

    canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: block;
        opacity: 0;
        border-radius: $radius-panel;
        touch-action: pan-y; // sideways drags move cells, vertical swipes scroll the page
        transition: opacity 0.4s ease;
    }

    .ready {
        .still {
            opacity: 0;
        }

        canvas {
            opacity: 1;
        }
    }

    .labels {
        position: absolute;
        inset: 0;
        z-index: 3;
        overflow: hidden;
        pointer-events: none;

        // Created by scene.js, which moves them with the cells.
        :global(.lb) {
            position: absolute;
            left: 0;
            top: 0;
            padding: 4px 6px;
            font: inherit;
            font-size: 14px;
            font-weight: 700;
            white-space: nowrap;
            color: $ink;
            background: none;
            border: 0;
            border-radius: 8px;
            text-shadow: 0 0 8px $surface, 0 0 3px $surface, 0 0 1px $surface;
            text-decoration: underline 2px transparent;
            text-underline-offset: 5px;
            transition: color 0.2s ease, text-decoration-color 0.2s ease;
        }

        :global(button.lb) {
            min-height: 32px;
            pointer-events: auto;
            cursor: pointer;
        }

        :global(.lb.on) {
            color: color-mix(in srgb, var(--g) 60%, $ink);
            text-decoration-color: var(--g);
        }

        :global(.lb:focus-visible) {
            outline: 2px solid $ink;
        }
    }

    .scale {
        position: absolute;
        left: 0;
        top: 0;
        z-index: 4;
        padding: 8px 14px;
        line-height: 1.3;
        background: #fff;
        border: 1px solid $border-soft;
        border-radius: 14px;

        b {
            display: block;
            font-size: 18px;
            font-weight: 800;
        }

        span {
            font-size: 13px;
            color: $ink-faint;
        }
    }

    .crumbs {
        position: absolute;
        left: 0;
        bottom: 0;
        z-index: 4;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        font-size: 13px;

        button {
            height: 40px;
            padding: 0 14px;
            font: inherit;
            font-weight: 700;
            color: $ink;
            background: #fff;
            border: 1px solid $border-soft;
            border-radius: $radius-pill;
            cursor: pointer;
        }

        b {
            padding: 0 6px;
        }
    }

    .card {
        position: absolute;
        right: 0;
        top: 0;
        z-index: 4;
        width: 284px;
        box-sizing: border-box;
        padding: 16px 18px;
        background: #fff;
        border: 1.5px solid color-mix(in srgb, var(--g) 50%, transparent);
        border-radius: $radius-card;
        box-shadow: 0 20px 50px rgba(4, 33, 12, 0.12), 0 0 0 6px color-mix(in srgb, var(--g) 9%, transparent);
        transition: opacity 0.3s ease, visibility 0.3s;

        &.away {
            opacity: 0;
            visibility: hidden;
        }

        p {
            margin: 0 0 8px;
            font-size: 14px;
            line-height: 1.5;
            color: $ink-soft;
        }

        .kind,
        .note {
            margin: 0;
            font-size: 13px;
            color: $ink-faint;
        }

        .kind {
            font-weight: 600;
        }

        h2 {
            margin: 2px 0 8px;
            font-size: 24px;
            line-height: 1.15;
            font-weight: 800;
            color: color-mix(in srgb, var(--g) 50%, $ink);

            &:focus {
                outline: none;
            }
        }

        ol {
            margin: 6px 0 8px;
            padding-left: 20px;
            font-size: 14px;
            line-height: 1.7;
            font-weight: 600;
        }
    }

    .go {
        @include cta(small);
    }

    .more {
        display: block;
        width: fit-content;
        margin-top: 12px;
        font-size: 14px;
        font-weight: 700;
        color: $green-text;
        text-underline-offset: 3px;
    }

    .units {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin: 10px 0;

        button {
            min-height: 34px;
            padding: 0 12px;
            font: inherit;
            font-size: 13px;
            font-weight: 700;
            color: $ink;
            background: color-mix(in srgb, var(--g) 8%, transparent);
            border: 1px solid color-mix(in srgb, var(--g) 45%, transparent);
            border-radius: $radius-pill;
            cursor: pointer;
        }
    }

    .crumbs button:focus-visible,
    .units button:focus-visible,
    .go:focus-visible {
        outline: 2px solid $ink;
        outline-offset: 2px;
    }

    .hint {
        position: absolute;
        right: 4px;
        bottom: 8px;
        z-index: 3;
        margin: 0;
        font-size: 13px;
        color: $ink-faint;
    }

    .tip {
        position: absolute;
        left: 0;
        top: 0;
        z-index: 5;
        padding: 6px 10px;
        font-size: 13px;
        font-weight: 600;
        white-space: nowrap;
        color: $surface;
        background: $ink;
        border-radius: 8px;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.15s ease;
    }

    // Same 700px as narrow() in scene.js: the card moves under the picture,
    // which shifts up to make room.
    @container (max-width: 699.98px) {
        .stage {
            height: 780px;
        }

        .still {
            left: 50%;
            top: 36.5%;
            width: min(499px, 100%);
        }

        .card {
            left: 0;
            top: auto;
            bottom: 56px;
            width: auto;
            padding: 12px 16px;
        }

        .hint {
            display: none;
        }

        .labels :global(.lb) {
            font-size: 11px;
        }
    }

    // ---- Responsive ----
    @media (max-width: 1343px) {
        .hero-text {
            max-width: none;
            flex-basis: 100%;
            display: grid;
            grid-template-columns: minmax(0, 620px) auto;
            column-gap: 56px;
            align-items: center;
            justify-content: space-between;

            > h1,
            > .lede {
                grid-column: 1;
            }

            > .lede {
                margin-bottom: 0;
            }
        }

        .hero-btns {
            grid-column: 2;
            grid-row: 1 / span 2;
            flex-direction: column;
            align-items: stretch;

            a {
                justify-content: center;
            }
        }

    }

    @media (max-width: 820px) {
        .hero-text {
            display: block;

            > .lede {
                margin-bottom: 36px;
            }
        }

        .hero-btns {
            flex-direction: row;
            align-items: center;
        }
    }

    @media (max-width: 480px) {
        h1 {
            font-size: 36px;
        }
    }
</style>
