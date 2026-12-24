<!--
    Glyph: Custom, from the HelixEd design (HelixEd-Courses).
    Motion: brackets pulse softly.

    Props
      size      px, default 24
      animated  idle motion on/off, default false (the global reduced-motion
                guard also stops it)
      delay     seconds; negative values start mid-cycle
      label     when set, the icon is announced as an image with this label;
                otherwise it is decorative (aria-hidden)
-->
<script lang="ts">
    export let size = 24;
    export let animated = false;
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
            <polyline class="br" points="88 80 40 128 88 176" />
            <polyline class="br" points="168 80 216 128 168 176" />
            <line x1="152" y1="56" x2="104" y2="200" />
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
        .animated .br {
            animation: bracket 3s ease-in-out infinite;
            animation-delay: var(--icon-delay);
        }

        @keyframes bracket {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.4; }
        }
    }
</style>
