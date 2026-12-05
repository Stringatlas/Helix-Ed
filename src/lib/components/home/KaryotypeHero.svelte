<!--
    HelixEd home hero: typed headline + the "karyotype" (two chromosomes whose
    gene loci are our programs). Ported from HelixEd-Redesign.dc.html
    (UI-REDESIGN-PLAN.md A2). Geometry and data live in $lib/karyotype.js.

    Performance notes
    - The chromosome SVGs are ~70 KB of path data each, so they are generated
      on the client only (the box keeps its size, so nothing shifts) and the
      static body is built once. Only the small glow overlay for the active
      gene is regenerated when the selection changes.
    - The DNA canvas animates only while on screen, and not at all under
      prefers-reduced-motion (a single still frame is drawn instead).
-->
<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import {
        CHROMS,
        ORDER,
        WORDS,
        buildDNA,
        drawDNA,
        fitCanvas,
        tipFadeAt,
        chromosomeSVG,
        inBiobrawlSeason,
    } from "$lib/karyotype.js";

    // Layout constants from the design (px, inside the 788×560 karyotype box).
    const X0 = [0, 554];
    const Y0 = [40, 110];
    const LBL = 96;
    const CW = 130;
    const GAP = 8;
    const PANEL_L = 274;
    const PANEL_W = 240;
    const PANEL_H = 460;
    const BOX_H = 560;
    const SVG_DETAIL = 120; // centreline samples per arm (design used 200; visually identical at this size)

    import type { Gene } from "$lib/karyotype.js";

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

    // ---- Selection -----------------------------------------------------------
    let active: string = ORDER[0].g.key;
    let hovering = false;
    let lastStep = 0;
    let flip = false;

    function pick(key: string) {
        hovering = true;
        active = key;
    }
    function leave() {
        hovering = false;
        // Resume auto-cycling a little sooner than a full interval.
        lastStep = performance.now() - 1400;
    }
    // Click/tap selects without entering the "hovering" pause: on touch
    // devices mouseleave/blur never reliably follow, which would stop the
    // auto-cycle for good. Restarting the timer gives the reader a full
    // interval on the tapped gene.
    function select(key: string) {
        active = key;
        lastStep = performance.now();
    }

    $: hit = ORDER.find((o) => o.g.key === active) ?? ORDER[0];
    $: ag = hit.g;
    $: chrom = CHROMS[hit.ci];
    $: ag, (flip = !flip); // retrigger the pop-in animation on every change

    // Zoom panel + wedge geometry (same maths as the design).
    $: gy = Y0[hit.ci] + (ag.pos / 100) * chrom.H;
    $: leftPair = hit.ci === 0;
    $: panelTop = Math.max(0, Math.min(BOX_H - PANEL_H, gy - PANEL_H * 0.42));
    $: wedge = (() => {
        const R = 24;
        const bx = leftPair ? X0[0] + LBL + GAP + CW : X0[1];
        const edge = leftPair ? PANEL_L : PANEL_L + PANEL_W;
        const inner = leftPair ? edge + 12 : edge - 12;
        return [
            [bx, gy - 9],
            [edge, panelTop + R],
            [inner, panelTop + R],
            [inner, panelTop + PANEL_H - R],
            [edge, panelTop + PANEL_H - R],
            [bx, gy + 9],
        ]
            .map((p) => p.join(","))
            .join(" ");
    })();
    $: panelOrigin = `${leftPair ? "0%" : "100%"} ${Math.round(((gy - panelTop) / PANEL_H) * 100)}%`;

    // ---- Chromosome SVGs (client only) ---------------------------------------
    let bodySvg: string[] = [];
    let glowSvg: string[] = [];

    function svgOpts(ci: number) {
        const c = CHROMS[ci];
        return {
            W: CW,
            H: c.H,
            cy: c.cen * c.H,
            n: SVG_DETAIL,
            tube: c.arm.tube,
            band: c.arm.band,
            bands: c.bands,
            bandK: c.bandK,
        };
    }
    function geneMarks(ci: number, activeKey: string) {
        const c = CHROMS[ci];
        return c.genes.map((g: Gene) => ({ y: (g.pos / 100) * c.H, col: g.col, on: g.key === activeKey }));
    }

    $: if (mounted) {
        glowSvg = CHROMS.map((_, ci) =>
            chromosomeSVG({ ...svgOpts(ci), glowOnly: true, genes: geneMarks(ci, active) })
        );
    }

    // ---- DNA canvas ----------------------------------------------------------
    let canvas: HTMLCanvasElement;
    let raf = 0;
    let visible = false;
    let reducedMotion = false;
    let mounted = false;

    function drawFrame(ctx: CanvasRenderingContext2D, rot: number, shown: number) {
        const sz = fitCanvas(canvas, ctx);
        if (!sz) return;
        const s = 13, r = 38, n = 40, cx = sz.W / 2, cy = sz.H / 2;
        const col = ag.col;
        const nodes = buildDNA({ cx, cy, top: cy - ((n - 1) * s) / 2, n, s, r, rot, tilt: 0 });
        drawDNA(ctx, nodes, {
            alpha: (i: number) => tipFadeAt(i / (n - 1)) * shown,
            glow: (i: number) => (i >= 9 && i <= 30 ? col : null),
        });
        ctx.font = "700 11px Montserrat, sans-serif";
        ctx.fillStyle = "#5b7262";
        ctx.textBaseline = "alphabetic";
        ctx.fillText("5′", cx - r - 26, 18);
        ctx.fillText("3′", cx - r - 26, sz.H - 8);
        ctx.fillText("3′", cx + r + 14, 18);
        ctx.fillText("5′", cx + r + 14, sz.H - 8);
    }

    let rot = 0;
    let shown = 0;
    function loop() {
        const ctx = canvas?.getContext("2d");
        if (!ctx) return;
        shown += (1 - shown) * 0.06;
        drawFrame(ctx, rot, shown);
        rot += 0.014;
        raf = requestAnimationFrame(loop);
    }
    function stopLoop() {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
    }

    // Redraw the still frame when the selection changes under reduced motion.
    $: if (mounted && reducedMotion && canvas && ag) {
        const ctx = canvas.getContext("2d");
        if (ctx) drawFrame(ctx, 0, 1);
    }

    let cycle: ReturnType<typeof setInterval> | undefined;
    let io: IntersectionObserver | undefined;
    let karyoEl: HTMLElement;

    onMount(() => {
        reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        bodySvg = CHROMS.map((_, ci) => chromosomeSVG({ ...svgOpts(ci), genes: geneMarks(ci, "") }));
        mounted = true;

        if (reducedMotion) return;

        startTyping();

        lastStep = performance.now();
        cycle = setInterval(() => {
            if (!visible || hovering || performance.now() - lastStep < 2200) return;
            lastStep = performance.now();
            const i = ORDER.findIndex((o) => o.g.key === active);
            active = ORDER[(i + 1) % ORDER.length].g.key;
        }, 100);

        io = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible && !raf) loop();
            else if (!visible) stopLoop();
        });
        io.observe(karyoEl);
    });

    onDestroy(() => {
        clearTimeout(typeTimer);
        clearInterval(cycle);
        io?.disconnect();
        stopLoop();
    });
</script>

<section class="hero">
    <div class="inner">
        <div class="hero-text">
            <h1>
                <span class="nowrap">Empowering future</span><br />
                <span class="typed nowrap" aria-hidden="true">{typed}<span class="caret">|</span></span>
                <span class="sr-only">scientists, engineers, doctors and innovators</span>
            </h1>
            <p class="lede">
                <strong>Summer science courses</strong> and the <strong>BioBrawl</strong> competition, run by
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

        <div class="karyo" bind:this={karyoEl}>
            <div class="box" style="--gene: {ag.col}">
                {#key flip}
                    <svg class="wedge" aria-hidden="true" width="788" height="560">
                        <polygon
                            points={wedge}
                            fill="{ag.col}22"
                            stroke="{ag.col}99"
                            stroke-width="1.2"
                            stroke-linejoin="round"
                        />
                    </svg>
                {/key}

                {#each CHROMS as c, ci}
                    {@const left = ci === 0}
                    <div class="pair" style="top: {Y0[ci]}px; left: {X0[ci]}px; width: {LBL + GAP + CW}px">
                        <div class="pair-row" style="height: {c.H}px; gap: {GAP}px">
                            {#if left}
                                <div class="labels left" role="group" aria-label="{c.title} genes">
                                    {#each c.genes as g}
                                        {@const on = g.key === active}
                                        <button
                                            type="button"
                                            class="gene-label"
                                            class:on
                                            style="top: calc({g.pos}% - 15px); --col: {g.col}"
                                            aria-pressed={on}
                                            aria-controls="karyo-panel"
                                            on:click={() => select(g.key)}
                                            on:mouseenter={() => pick(g.key)}
                                            on:mouseleave={leave}
                                            on:focus={() => pick(g.key)}
                                            on:blur={leave}><span class="dot" />{g.name}</button
                                        >
                                    {/each}
                                </div>
                            {/if}

                            <div class="chromosome" style="width: {CW}px; height: {c.H}px">
                                {#if mounted}
                                    {#key active}
                                        <div class="glow">{@html glowSvg[ci] ?? ""}</div>
                                    {/key}
                                    <div class="body">{@html bodySvg[ci] ?? ""}</div>
                                {/if}
                                {#each c.genes as g}
                                    <!-- Pointer convenience only; the labels beside the chromosome
                                         are the keyboard/screen-reader controls for the same genes. -->
                                    <!-- svelte-ignore a11y-click-events-have-key-events a11y-no-static-element-interactions -->
                                    <div
                                        class="locus"
                                        style="top: calc({g.pos}% - 12px)"
                                        on:click={() => select(g.key)}
                                        on:mouseenter={() => pick(g.key)}
                                        on:mouseleave={leave}
                                    />
                                {/each}
                            </div>

                            {#if !left}
                                <div class="labels right" role="group" aria-label="{c.title} genes">
                                    {#each c.genes as g}
                                        {@const on = g.key === active}
                                        <button
                                            type="button"
                                            class="gene-label"
                                            class:on
                                            style="top: calc({g.pos}% - 15px); --col: {g.col}"
                                            aria-pressed={on}
                                            aria-controls="karyo-panel"
                                            on:click={() => select(g.key)}
                                            on:mouseenter={() => pick(g.key)}
                                            on:mouseleave={leave}
                                            on:focus={() => pick(g.key)}
                                            on:blur={leave}><span class="dot" />{g.name}</button
                                        >
                                    {/each}
                                </div>
                            {/if}
                        </div>
                        <div class="title-box" style={left ? `margin-left: ${LBL + GAP}px` : ""}>
                            <p class="num">{c.num}</p>
                            <p class="title" style="color: {c.arm.title}">{c.title}</p>
                        </div>
                    </div>
                {/each}

                {#key flip}
                    <div
                        id="karyo-panel"
                        class="panel"
                        style="top: {panelTop}px; transform-origin: {panelOrigin}"
                    >
                        <p class="panel-name" style="color: {ag.ink}">{ag.name}</p>
                        <canvas bind:this={canvas} aria-hidden="true" />
                        <p class="panel-desc">{ag.desc}</p>
                    </div>
                {/key}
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
    }

    .caret {
        display: inline-block;
        width: 3px;
        margin-left: 3px;
        color: transparent;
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

    // ---- Karyotype ----
    .karyo {
        flex: 0 0 788px;
    }

    .box {
        position: relative;
        width: 788px;
        height: 560px;
    }

    .wedge {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: visible;
        z-index: 2;
    }

    .pair {
        position: absolute;
    }

    .pair-row {
        position: relative;
        display: flex;
    }

    .labels {
        position: relative;
        width: 96px; // label column, same as the design
        flex: 0 0 96px;
        height: 100%;
    }

    .gene-label {
        position: absolute;
        display: flex;
        align-items: center;
        white-space: nowrap;
        font: inherit;
        font-size: 13px;
        font-weight: 600;
        color: $ink;
        background: transparent;
        border: 1px solid transparent;
        border-radius: $radius-pill;
        padding: 6px 10px;
        min-height: 30px;
        cursor: pointer;
        transition: background 0.25s ease, border-color 0.25s ease;

        &.on {
            font-size: 14px;
            font-weight: 800;
            background: #fff;
            border-color: var(--col);
        }

        &:focus-visible {
            outline: 2px solid $ink;
            outline-offset: 2px;
        }

        .dot {
            display: inline-block;
            flex: 0 0 10px;
            width: 10px;
            height: 10px;
            border-radius: 50%;
            margin-right: 8px;
            background: var(--col);
        }
    }

    .labels.left .gene-label {
        right: 4px;
    }

    .labels.right .gene-label {
        left: 4px;
    }

    .chromosome {
        position: relative;
        flex: 0 0 auto;
    }

    @media (prefers-reduced-motion: no-preference) {
        .chromosome {
            animation: chrFloat 5s ease-in-out infinite;
        }

        .glow {
            animation: fadeIn 0.75s ease-out both;
        }

        .wedge {
            animation: fadeIn 0.45s ease both;
        }

        .panel {
            animation: pop 0.55s cubic-bezier(0.22, 1.3, 0.36, 1) both;
        }
    }

    .body,
    .glow {
        position: absolute;
        inset: 0;
    }

    .body {
        filter: drop-shadow(0 4px 6px rgba(4, 33, 12, 0.18));
    }

    .glow {
        // Sits under the body, so the colored halo shows around the band's edges.
        z-index: 0;
    }

    .body {
        z-index: 1;
    }

    .locus {
        position: absolute;
        z-index: 2;
        left: -7px;
        right: -7px;
        height: 24px;
        border-radius: 8px;
        cursor: pointer;
    }

    .title-box {
        margin-top: 14px;
        width: 130px;
        text-align: center;

        p {
            margin: 0;
        }
    }

    .num {
        font-size: 13px;
        font-weight: 800;
        letter-spacing: 0.08em;
        color: $ink-faint;
    }

    .title {
        margin-top: 2px !important;
        font-size: 18px;
        font-weight: 800;
    }

    .panel {
        position: absolute;
        z-index: 3;
        left: 274px;
        width: 240px;
        height: 460px;
        box-sizing: border-box;
        overflow: hidden;
        background: #fff;
        border: 1.5px solid color-mix(in srgb, var(--gene) 53%, transparent);
        border-radius: 24px;
        padding: 18px;
        box-shadow: 0 20px 50px rgba(4, 33, 12, 0.12), 0 0 0 6px color-mix(in srgb, var(--gene) 8%, transparent);
        display: flex;
        flex-direction: column;
        gap: 10px;

        p {
            margin: 0;
        }

        canvas {
            width: 100%;
            height: 280px;
            display: block;
            border-radius: 16px;
            background: $surface;
            filter: drop-shadow(0 0 10px color-mix(in srgb, var(--gene) 33%, transparent));
            transition: filter 0.4s ease;
        }
    }

    .panel-name {
        font-size: 22px;
        font-weight: 800;
    }

    .panel-desc {
        font-size: 14px;
        line-height: 1.55;
        color: $ink-soft;
    }

    @keyframes chrFloat {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-6px); }
    }

    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    @keyframes pop {
        from { opacity: 0; transform: scale(0.4); }
        to { opacity: 1; transform: none; }
    }

    // ---- Responsive (breakpoints from the design) ----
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

        .karyo {
            margin: 0 auto;
        }
    }

    @media (max-width: 860px) {
        .karyo {
            flex-basis: auto;
            zoom: 0.85;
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

    @media (max-width: 720px) {
        .karyo {
            zoom: 0.7;
        }
    }

    @media (max-width: 600px) {
        .karyo {
            zoom: 0.56;
        }
    }

    @media (max-width: 480px) {
        .karyo {
            zoom: 0.42;
        }

        h1 {
            font-size: 36px;
        }
    }
</style>
