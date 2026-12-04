<script lang="ts">
    /*
     * Micropipette cursor drawn as an element that follows the pointer.
     *
     * A CSS `cursor: url(...)` image flickers in Chrome on macOS while the
     * mouse moves (tested at 48px, 32px, with and without image-set), so on
     * fine pointers we hide the system cursor and draw the pipette ourselves.
     * Without JS, or on touch devices, pipette-cursor.css's CSS cursor (or no
     * custom cursor) applies instead.
     */
    import { onMount } from "svelte";

    // Tip of the pipette inside the 48x48 image.
    const HOTSPOT_X = 6;
    const HOTSPOT_Y = 44;

    let el: HTMLDivElement;
    let visible = false;
    let pressed = false;

    onMount(() => {
        if (!window.matchMedia("(pointer: fine)").matches) return;

        const root = document.documentElement;
        root.classList.add("pipette-cursor-on");

        const move = (e: PointerEvent) => {
            if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
            el.style.transform = `translate3d(${e.clientX - HOTSPOT_X}px, ${e.clientY - HOTSPOT_Y}px, 0)`;
            visible = true;
        };
        const down = () => (pressed = true);
        const up = () => (pressed = false);
        // Hide when the pointer leaves the window, so it doesn't stick at the edge.
        const leave = (e: MouseEvent) => {
            if (!e.relatedTarget) visible = false;
        };

        window.addEventListener("pointermove", move, { passive: true });
        window.addEventListener("pointerdown", down, { passive: true });
        window.addEventListener("pointerup", up, { passive: true });
        window.addEventListener("blur", up);
        document.addEventListener("mouseout", leave);

        return () => {
            root.classList.remove("pipette-cursor-on");
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerdown", down);
            window.removeEventListener("pointerup", up);
            window.removeEventListener("blur", up);
            document.removeEventListener("mouseout", leave);
        };
    });
</script>

<div class="pipette-cursor" class:visible bind:this={el} aria-hidden="true">
    <img src="/cursors/pipette.png" srcset="/cursors/pipette.png 1x, /cursors/pipette@2x.png 2x" alt="" width="48" height="48" class:hidden={pressed} />
    <img src="/cursors/pipette-pressed.png" srcset="/cursors/pipette-pressed.png 1x, /cursors/pipette-pressed@2x.png 2x" alt="" width="48" height="48" class:hidden={!pressed} />
</div>

<style lang="scss">
    .pipette-cursor {
        position: fixed;
        top: 0;
        left: 0;
        width: 48px;
        height: 48px;
        pointer-events: none;
        z-index: 2147483647;
        will-change: transform;
        opacity: 0;

        &.visible {
            opacity: 1;
        }

        img {
            position: absolute;
            inset: 0;
            display: block;
            user-select: none;
            -webkit-user-drag: none;
        }
        // Both states stay loaded so the first press doesn't flash.
        .hidden {
            visibility: hidden;
        }
    }

    // Hide the system cursor only while the drawn one is active.
    :global(html.pipette-cursor-on .pipette),
    :global(html.pipette-cursor-on .pipette *) {
        cursor: none !important;
    }
</style>
