/**
 * Scroll-reveal: fades and rises an element into place the first time it
 * enters the viewport.
 *
 *   <div use:reveal>…</div>
 *   <div use:reveal={{ delay: 80 }}>…</div>   // stagger siblings
 *
 * Under prefers-reduced-motion, or without IntersectionObserver, the element
 * is shown immediately. The hidden start state is only applied from JS, so
 * SSR/no-JS output is always fully visible.
 */
export interface RevealOptions {
    /** ms before the transition starts once visible */
    delay?: number;
    /** px to rise from */
    y?: number;
}

const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function reveal(node: HTMLElement, opts: RevealOptions = {}) {
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
        return {};
    }

    // Content already on screen at mount (e.g. above the fold on hydration)
    // stays as rendered; hiding it would make server-rendered HTML flicker.
    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
        return {};
    }

    const { delay = 0, y = 14 } = opts;
    const prev = {
        opacity: node.style.opacity,
        transform: node.style.transform,
        transition: node.style.transition,
    };

    node.style.opacity = "0";
    node.style.transform = `translateY(${y}px)`;

    const show = () => {
        node.style.transition = `opacity 0.8s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 0.8s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`;
        node.style.opacity = prev.opacity;
        node.style.transform = prev.transform;
        // Hand the element's own transitions (e.g. hover lift) back once the
        // reveal's transform transition finishes. Ignore transitionend events
        // that bubble up from children or belong to the opacity transition.
        const done = (e: TransitionEvent) => {
            if (e.target !== node || e.propertyName !== "transform") return;
            node.style.transition = prev.transition;
            node.removeEventListener("transitionend", done);
        };
        node.addEventListener("transitionend", done);
    };

    const io = new IntersectionObserver(
        (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
                show();
                io.disconnect();
            }
        },
        { rootMargin: "0px 0px -10% 0px" }
    );
    io.observe(node);

    return {
        destroy() {
            io.disconnect();
        },
    };
}
