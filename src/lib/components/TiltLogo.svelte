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
        const mq = window.matchMedia("(prefers-reduced-motion: no-preference)");
        const update = () => (enabled = mq.matches);
        update();
        mq.addEventListener("change", update);
        return () => mq.removeEventListener("change", update);
    });

    onDestroy(() => {
        if (typeof cancelAnimationFrame !== "undefined") cancelAnimationFrame(raf);
        clearTimeout(settle);
    });

    // One fixed light, up and to the left, in front of the logo (CSS axes:
    // x right, y down, z toward the viewer). Tilting changes how the face meets
    // that light; the light itself never moves.
    const L = (() => {
        const v = [-0.45, -0.6, 0.66];
        const n = Math.hypot(...v);
        return v.map((c) => c / n);
    })();
    // Half-vector between the light and a viewer straight ahead: where it lands
    // on the face is where the reflection of the light shows up.
    const H = (() => {
        const v = [L[0], L[1], L[2] + 1];
        const n = Math.hypot(...v);
        return v.map((c) => c / n);
    })();
    // Shading falls away from the light and the glow is cast away from it:
    // both point the same way whatever the cursor does.
    const shadeAngle = `${((Math.atan2(-L[0], L[1]) * 180) / Math.PI).toFixed(0)}deg`;
    const glowX = `${(-L[0] * 18).toFixed(1)}px`;
    const glowY = `${(-L[1] * 18).toFixed(1)}px`;
    // How far (in % of the logo) the reflection slides per unit of the half-vector.
    const SPREAD = 95;

    function apply() {
        raf = 0;
        if (!outer) return;
        // Cursor on the right edge -> right side dips away (rotateY positive), top -> top dips away.
        const ry = (px - 0.5) * 2 * maxTilt;
        const rx = (0.5 - py) * 2 * maxTilt;
        outer.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
        outer.style.setProperty("--rx", `${rx.toFixed(2)}deg`);

        const a = (rx * Math.PI) / 180;
        const b = (ry * Math.PI) / 180;
        const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];

        // The face's normal after rotateX(rx) rotateY(ry); how squarely it
        // faces the light, compared with lying flat, sets the shading.
        const n = [sb, -cb * sa, cb * ca];
        const facing = n[0] * L[0] + n[1] * L[1] + n[2] * L[2] - L[2];
        outer.style.setProperty("--shade", Math.min(1, Math.max(0, 0.35 - facing * 2.6)).toFixed(3));
        outer.style.setProperty("--lit", Math.min(1, Math.max(0.25, 0.7 + facing * 2)).toFixed(3));

        // The half-vector seen from the face's own frame (the inverse rotation):
        // tilt the face one way and the reflection slides the other way across it.
        const y1 = H[1] * ca + H[2] * sa;
        const z1 = -H[1] * sa + H[2] * ca;
        const hx = H[0] * cb - z1 * sb;
        outer.style.setProperty("--gx", `${(50 + hx * SPREAD).toFixed(1)}%`);
        outer.style.setProperty("--gy", `${(50 + y1 * SPREAD).toFixed(1)}%`);
    }

    function schedule() {
        if (!raf) raf = requestAnimationFrame(apply);
    }

    // A mouse tilts it by hovering; a finger by touching it and sliding around.
    // The finger moves only the logo, even once it has slid off the edge; the
    // page scrolls from anywhere beside it.
    function onMove(e: PointerEvent) {
        if (!enabled) return;
        clearTimeout(settle);
        const r = outer.getBoundingClientRect();
        px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
        active = true;
        schedule();
    }

    // touch-action (below) stops the scroll in current browsers; this covers any
    // that ignore it. Two fingers are left alone to zoom.
    function holdPage(e: TouchEvent) {
        if (enabled && e.touches.length === 1 && e.cancelable) e.preventDefault();
    }

    // A quick tap would be over before the tilt shows, so hold it for a moment.
    let settle: ReturnType<typeof setTimeout> | undefined;
    function onLeave(e: PointerEvent) {
        clearTimeout(settle);
        if (e.pointerType === "mouse") reset();
        else settle = setTimeout(reset, 260);
    }

    function reset() {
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
    on:touchstart|nonpassive={holdPage}
    on:touchmove|nonpassive={holdPage}
    on:pointerdown={onMove}
    on:pointermove={onMove}
    on:pointerleave={onLeave}
    on:pointercancel={onLeave}
    style="--mask: url('{src}'); --shade-angle: {shadeAngle}; --glow-x: {glowX}; --glow-y: {glowY}"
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
        -webkit-touch-callout: none;
        -webkit-tap-highlight-color: transparent;
        --rx: 0deg;
        --ry: 0deg;
        --gx: 50%;
        --gy: 50%;
        --shade: 0;
        --lit: 1;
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
        -webkit-user-select: none;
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
    // read comes from darkening the side away from the light, more strongly
    // as the face turns away from it.
    .shade {
        mix-blend-mode: multiply;
        background: linear-gradient(
            var(--shade-angle),
            rgba(20, 40, 20, 0) 15%,
            rgba(20, 40, 20, 0.3) 70%,
            rgba(20, 40, 20, 0.45) 100%
        );
    }

    // The light's reflection plus a diagonal sheen through it; shows on the
    // antlers and outlines, and slides as the face tilts.
    .gleam {
        mix-blend-mode: screen;
        background:
            radial-gradient(circle at var(--gx) var(--gy), rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.14) 25%, rgba(255, 255, 255, 0) 50%),
            linear-gradient(
                115deg,
                rgba(255, 255, 255, 0) calc(var(--gx) - 25%),
                rgba(255, 255, 255, 0.22) var(--gx),
                rgba(255, 255, 255, 0) calc(var(--gx) + 25%)
            );
    }

    @media (prefers-reduced-motion: no-preference) {
        // Without this a finger scrolls the page and tilts the logo at once.
        .tl {
            touch-action: pinch-zoom;
        }
        .active .tilt {
            transform: perspective(800px) rotateX(var(--rx)) rotateY(var(--ry)) scale(1.04);
            transition: transform 0.08s linear, filter 0.5s ease;
            filter: drop-shadow(var(--glow-x) var(--glow-y) 14px rgba(0, 224, 0, 0.35));
        }
        // Slower to a finger, which lands all at once instead of gliding in.
        @media (hover: none) {
            .active .tilt {
                transition: transform 0.18s ease-out, filter 0.5s ease;
            }
        }
        .active .shade,
        .active .gleam {
            transition: opacity 0.12s linear;
        }
        .active .shade {
            opacity: var(--shade);
        }
        .active .gleam {
            opacity: var(--lit);
        }
    }
</style>
