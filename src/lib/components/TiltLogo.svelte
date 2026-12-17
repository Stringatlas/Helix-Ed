<script lang="ts">
    export let src: string;
    export let width: number;
    export let height: number;
    export let alt = "";
    export let maxTilt = 15;
    let className = "";
    export { className as class };

    let outer: HTMLDivElement;
    let active = false;
    let raf = 0;
    let enabled = false;
    let px = 0.5;
    let py = 0.5;

    import { onMount, onDestroy } from "svelte";

    onMount(() => {
        const mq = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
        const update = () => (enabled = mq.matches);
        update();
        mq.addEventListener("change", update);
        return () => mq.removeEventListener("change", update);
    });

    onDestroy(() => {
        if (typeof cancelAnimationFrame !== "undefined") cancelAnimationFrame(raf);
    });

    function apply() {
        raf = 0;
        if (!outer) return;
        // Cursor on the right edge -> right side dips away (rotateY positive), top -> top dips away.
        outer.style.setProperty("--ry", `${((px - 0.5) * 2 * maxTilt).toFixed(2)}deg`);
        outer.style.setProperty("--rx", `${((0.5 - py) * 2 * maxTilt).toFixed(2)}deg`);
        outer.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        outer.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        // Shadow falls opposite the cursor, as if lit from where it points.
        outer.style.setProperty("--sx", `${((0.5 - px) * 24).toFixed(1)}px`);
        outer.style.setProperty("--sy", `${((0.5 - py) * 24).toFixed(1)}px`);
    }

    function schedule() {
        if (!raf) raf = requestAnimationFrame(apply);
    }

    function onMove(e: PointerEvent) {
        if (!enabled || e.pointerType !== "mouse") return;
        const r = outer.getBoundingClientRect();
        px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
        active = true;
        schedule();
    }

    function onLeave() {
        active = false;
        px = 0.5;
        py = 0.5;
        schedule();
    }
</script>

<div
    class="tl {className}"
    class:active
    bind:this={outer}
    on:pointermove={onMove}
    on:pointerleave={onLeave}
    style="--mask: url('{src}')"
>
    <div class="tilt">
        <img {src} {alt} {width} {height} draggable="false" />
        <div class="shade" aria-hidden="true"></div>
        <div class="gleam" aria-hidden="true"></div>
    </div>
</div>

<style lang="scss">
    .tl {
        display: block;
        pointer-events: auto;
        --rx: 0deg;
        --ry: 0deg;
        --mx: 50%;
        --my: 50%;
        --sx: 0px;
        --sy: 0px;
    }

    .tilt {
        position: relative;
        width: 100%;
        transform-style: preserve-3d;
        will-change: transform;
        transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1), filter 0.5s ease;
    }

    img {
        display: block;
        width: 100%;
        height: auto;
        user-select: none;
    }

    // Both layers are clipped to the stag's silhouette so nothing shows over
    // the transparent background.
    .shade,
    .gleam {
        position: absolute;
        inset: 0;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.4s ease;
        -webkit-mask-image: var(--mask);
        mask-image: var(--mask);
        -webkit-mask-size: 100% 100%;
        mask-size: 100% 100%;
        -webkit-mask-repeat: no-repeat;
        mask-repeat: no-repeat;
    }

    // The stag is mostly white, which a highlight can't brighten, so the 3D
    // read comes from darkening the side facing away from the cursor.
    .shade {
        mix-blend-mode: multiply;
        background: radial-gradient(
            circle at var(--mx) var(--my),
            rgba(0, 0, 0, 0) 25%,
            rgba(20, 40, 20, 0.22) 75%,
            rgba(20, 40, 20, 0.35) 110%
        );
    }

    // Highlight under the cursor plus a diagonal sheen; shows on the antlers
    // and outlines.
    .gleam {
        mix-blend-mode: screen;
        background:
            radial-gradient(circle at var(--mx) var(--my), rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.14) 25%, rgba(255, 255, 255, 0) 50%),
            linear-gradient(
                115deg,
                rgba(255, 255, 255, 0) calc(var(--mx) - 25%),
                rgba(255, 255, 255, 0.22) var(--mx),
                rgba(255, 255, 255, 0) calc(var(--mx) + 25%)
            );
    }

    @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
        .active .tilt {
            transform: perspective(800px) rotateX(var(--rx)) rotateY(var(--ry)) scale(1.04);
            transition: transform 0.08s linear, filter 0.5s ease;
            filter: drop-shadow(var(--sx) var(--sy) 14px rgba(0, 224, 0, 0.35));
        }
        .active .shade,
        .active .gleam {
            opacity: 1;
        }
    }
</style>
