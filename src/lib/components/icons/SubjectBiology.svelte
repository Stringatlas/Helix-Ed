<!--
    Glyph: Custom, from the HelixEd design (HelixEd-Courses).
    Motion: rungs between the two strands pulse softly.

    Props
      size      px, default 24
      animated  idle motion on/off, default true (the global reduced-motion
                guard also stops it)
      delay     seconds; negative values start mid-cycle
      label     when set, the icon is announced as an image with this label;
                otherwise it is decorative (aria-hidden)
-->
<script lang="ts">
    export let size = 24;
    export let animated = true;
    export let delay = 0;
    export let label: string | undefined = undefined;
</script>

<span
    class="icon"
    class:animated
    style="--icon-delay: {delay}s"
    role={label ? "img" : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : "true"}
>
    <span class="g">
        <svg width={size} height={size} viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="M80,24c0,72,96,136,96,208" />
            <path d="M176,24c0,72-96,136-96,208" />
            <line class="rung" x1="92" y1="64" x2="164" y2="64" />
            <line class="rung" x1="100" y1="96" x2="156" y2="96" />
            <line class="rung" x1="100" y1="160" x2="156" y2="160" />
            <line class="rung" x1="92" y1="192" x2="164" y2="192" />
        </svg>
    </span>
</span>

<style>
    .icon {
        display: inline-flex;
        line-height: 0;
    }

    .g {
        display: flex;
    }

    @media (prefers-reduced-motion: no-preference) {
        .animated .rung {
            animation: rung 3s ease-in-out infinite;
            animation-delay: var(--icon-delay);
        }

        @keyframes rung {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.35; }
        }
    }
</style>
