<!--
    HelixEd home hero: typed headline + a 3D blastocyst whose cells are our
    programs. A cell opens into its nucleus (chromosomes = units), and a
    chromosome dives down to its DNA (topics). Content lives in
    $lib/blastocyst/content.ts, the 3D scene in $lib/blastocyst/scene.js.

    Performance notes
    - three.js and the scene load after the rest of the page. Until then, and for
      good where WebGL is missing, a still image of the same view holds the
      place, so nothing shifts.
    - On touch screens a tapped cell opens full screen. In the page, a finger has
      to share the hero with scrolling, which kept cutting the animations short.
    - It draws only while on screen. Under prefers-reduced-motion the cells
      don't drift and the camera cuts instead of flying.
-->
<script lang="ts">
    import { onMount, onDestroy, tick } from "svelte";
    import { PROGRAMS, WORDS, inBiobrawlSeason } from "$lib/blastocyst/content";
    import type { Blastocyst, HeroState } from "$lib/blastocyst/scene";
    import { BIOBRAWL_PROMO } from "$lib/util";
    import { pushState } from "$app/navigation";
    import { page } from "$app/stores";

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
    let cellsBox: HTMLElement;
    let stage: HTMLElement;
    let canvas: HTMLCanvasElement;
    let labels: HTMLElement;
    let tip: HTMLElement;
    let here: HTMLElement | undefined;

    let scene: Blastocyst | null = null;
    let ready = false;
    let gone = false;
    let visible = false;
    let canHover = true;
    let io: IntersectionObserver | undefined;

    let view: HeroState = {
        level: 0,
        busy: false,
        program: 3, // Biology, until something is hovered
        unit: 0,
        scale: ["", ""],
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

    // The control that was pressed disappears as the view changes. For keyboard
    // users, move focus to where they are now, or to the cell they came out of.
    let refocus = false;
    function onState(s: HeroState) {
        const arrived = view.busy && !s.busy;
        view = s;
        // Closed from inside a cell: fly back out to all the cells.
        if (!full && leaving && !s.busy) {
            if (s.level === 0) leaving = false;
            else queueMicrotask(() => scene?.backTo(0));
        }
        if (arrived && refocus) {
            refocus = false;
            const name = PROGRAMS[s.program].name;
            // The cell's own label is back one frame after the camera stops.
            tick().then(() =>
                requestAnimationFrame(() =>
                    requestAnimationFrame(() => {
                        const cell = [...labels.children].find((l) => l.textContent === name) as HTMLElement | undefined;
                        (s.level === 0 ? cell : here)?.focus({ preventScroll: true });
                    }),
                ),
            );
        }
    }
    // A click with detail 0 came from the keyboard or a screen reader.
    function noteKeyboard(e: MouseEvent) {
        if (e.detail === 0 && (e.target as HTMLElement).closest("button")) refocus = true;
    }

    // ---- Full screen, on touch screens -----------------------------------------
    let full = false;
    let leaving = false;

    /** Glide the picture from where it was to its new place. */
    function glide(from: DOMRect) {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const to = canvas.getBoundingClientRect();
        const k = Math.min(from.width, from.height) / Math.min(to.width, to.height);
        const dx = from.left + from.width / 2 - to.left - to.width / 2;
        const dy = from.top + from.height / 2 - to.top - to.height / 2;
        canvas.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${k})` }, { transform: "none" }], {
            duration: 380,
            easing: "cubic-bezier(0.2, 0.7, 0.2, 1)",
        });
    }

    async function beforeOpen() {
        if (full || !window.matchMedia("(pointer: coarse)").matches) return;
        const from = canvas.getBoundingClientRect();
        cellsBox.style.height = `${from.height}px`; // the page keeps its shape behind
        full = true;
        pushState("", { cells: true });
        leaving = false;
        document.documentElement.style.overflow = "hidden";
        await tick();
        scene?.fit();
        glide(from);
    }

    async function close() {
        const from = canvas.getBoundingClientRect();
        full = false;
        document.documentElement.style.overflow = "";
        cellsBox.style.height = "";
        await tick();
        scene?.fit();
        glide(from);
        if (view.level > 0 || view.busy) {
            leaving = true;
            scene?.backTo(0);
        }
    }
    // Opening adds a step to the browser's history. The ✕ and the phone's back
    // gesture both step back over it, and that is what closes the view. The step
    // shows up in $page a moment after it is added, so wait to see it first.
    let stepped = false;
    $: watchHistory(!!$page.state.cells);
    function watchHistory(there: boolean) {
        if (there) stepped = full;
        else if (stepped) {
            stepped = false;
            if (full) close();
        }
    }
    function dismiss() {
        if (stepped) history.back();
        else if (full) close();
    }

    // Safari can still pan a fixed layer; two fingers are left alone to zoom.
    function holdPage(e: TouchEvent) {
        if (full && e.touches.length === 1 && e.cancelable) e.preventDefault();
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
                beforeOpen,
                onLost: () => {
                    if (full) dismiss();
                    scene = null;
                    ready = false;
                    view = { ...view, level: 0, busy: false };
                },
                cancelled: () => gone,
            });
            if (!scene) return;
            ready = true;
            scene.setActive(visible);
        } catch (e) {
            // No WebGL, or the chunk didn't load: the still image stays.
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
        if (full) document.documentElement.style.overflow = "";
        clearTimeout(typeTimer);
        clearTimeout(loadTimer);
        if (typeof window !== "undefined") window.removeEventListener("load", loadSoon);
        io?.disconnect();
        scene?.destroy();
        scene = null;
    });
</script>

<svelte:window on:keydown={(e) => full && e.key === "Escape" && dismiss()} />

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

        <div class="cells" class:full bind:this={cellsBox}>
            <!-- svelte-ignore a11y-click-events-have-key-events a11y-no-static-element-interactions -->
            <div
                class="stage"
                class:ready
                bind:this={stage}
                role={full ? "dialog" : undefined}
                aria-modal={full || undefined}
                aria-label={full ? "HelixEd programs" : undefined}
                on:click={noteKeyboard}
                on:pointerenter={load}
                on:touchmove|nonpassive={holdPage}
            >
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
                            <b bind:this={here} tabindex="-1">{view.level === 2 ? unit.name : program.name}</b>
                            <a href={more.href} data-sveltekit-replacestate={full ? "" : "off"}>{more.text}</a>
                        </nav>
                    {/if}
                {/if}

                {#if full}
                    <button type="button" class="close" aria-label="Close" on:click={dismiss}>
                        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19" /></svg>
                    </button>
                {/if}

                {#if ready}
                    <p class="hint" class:inside={view.level > 0} class:dna={view.level === 2} aria-hidden="true">
                        {#if view.busy}&nbsp;{:else if view.level === 0}{canHover ? "Click" : "Tap"} a cell to look inside{:else if view.level === 1}{canHover
                                ? "Click"
                                : "Tap"} a chromosome to zoom in{:else}{canHover ? "Hover" : "Slide along"} the DNA to unzip it{/if}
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
        flex: 0 1 504px;
        min-width: 0;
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
        flex: 1 1 480px;
        min-width: 0;
        container-type: inline-size;
    }

    .stage {
        position: relative;
        height: 640px;
    }

    // The still is placed by the scene's own camera numbers (fieldPose in
    // scene.js), so the 3D view fades in exactly on top of it.
    .still {
        position: absolute;
        left: 50%;
        top: 50%;
        width: min(640px, 100%);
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
        // Swipes scroll the page unless they start on something: scene.js holds
        // the page still for those.
        touch-action: pan-y pinch-zoom;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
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

        // The names cover much of the cells on a phone. Let touches through, so a
        // swipe that starts on a name moves its cell; scene.js finds the name.
        @media (pointer: coarse) {
            :global(button.lb) {
                pointer-events: none;
            }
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
            outline: none; // only focused by script, to say where you are
        }

        a {
            padding: 0 6px;
            font-weight: 700;
            color: $green-text;
            text-underline-offset: 3px;
        }
    }

    .crumbs button:focus-visible,
    .crumbs a:focus-visible {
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

    // Same 700px as narrow() in scene.js: as wide as it can be, with room above
    // and below for the labels.
    @container (max-width: 699.98px) {
        .stage {
            max-height: calc(#{"100cqw"} + 96px); // quoted: svelte-check doesn't know cqw yet
        }

        .labels :global(.lb) {
            font-size: 13px;
        }
    }

    @container (max-width: 479.98px) {
        .labels :global(.lb) {
            font-size: 11px;
        }

        .hint {
            right: 0;
            left: 0;
            text-align: center;

            &.inside {
                display: none;
            }
        }
    }

    // ---- Full screen, on touch screens ----
    .full {
        container-type: normal; // a container would hold the fixed stage inside it

        .stage {
            position: fixed;
            inset: 0;
            z-index: 1100; // over the navbar (1000)
            height: auto;
            max-height: none;
            background: $surface;
            touch-action: pinch-zoom;
        }

        canvas {
            border-radius: 0;
            touch-action: pinch-zoom;
        }

        .scale {
            left: 16px;
            top: 16px;
        }

        // A solid strip, so the DNA doesn't run through the words.
        .crumbs {
            left: 0;
            right: 0;
            padding: 12px 16px 20px;
            background: $surface;
            border-top: 1px solid $border-soft;
        }

        .hint {
            left: 0;
            right: 0;
            bottom: 112px;
            text-align: center;

            // Upright DNA has the middle; the space beside it is free.
            @media (orientation: portrait) {
                &.dna {
                    left: calc(50% + 48px);
                    right: 12px;
                    bottom: 26%;
                    text-align: left;
                }
            }
        }

        // A sideways phone has no height to spare: keep to the corners.
        @media (orientation: landscape) {
            .crumbs {
                right: auto;
                padding: 0 0 16px 16px;
                background: none;
                border: 0;
            }

            .hint {
                left: auto;
                right: 16px;
                bottom: 26px;
            }
        }

        .labels :global(.lb) {
            font-size: 13px;
        }
    }

    .close {
        position: absolute;
        right: 16px;
        top: 16px;
        z-index: 5;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 48px;
        height: 48px;
        padding: 0;
        color: $ink;
        background: #fff;
        border: 1px solid $border-soft;
        border-radius: 50%;
        cursor: pointer;

        &:focus-visible {
            outline: 2px solid $ink;
            outline-offset: 2px;
        }
    }

    // ---- Responsive ----
    @media (max-width: 1099px) {
        .hero-text {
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
