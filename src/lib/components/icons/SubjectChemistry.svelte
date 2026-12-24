<!--
    Reference icon component (UI-REDESIGN-PLAN.md §1.3). Every icon in this
    folder follows this exact shape: only the <path>s, the motion class and
    its keyframes differ.

    Glyph: Custom / Phosphor-derived, from the HelixEd design
    Motion: liquid slosh with rippling wave.

    Props
      size      px, default 24
      animated  idle motion on/off, default false (the global reduced-motion
                guard also stops it)
      delay     seconds; negative values start mid-cycle so a row of icons
                doesn't move in lockstep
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
        <svg width={size} height={size} viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false">
            <defs>
                <clipPath id="flaskClip">
                    <path d="M112,40h32V99.14a7.93,7.93,0,0,0,1.14,4.11L208,208H48L110.86,103.25A7.93,7.93,0,0,0,112,99.14Z" />
                </clipPath>
            </defs>
            <g clip-path="url(#flaskClip)">
                <g class="slosh">
                    <path class="wave" opacity="0.45" d="M-60,158 Q-30,146 0,158 T60,158 T120,158 T180,158 T240,158 T300,158 V300 H-60 Z" />
                </g>
            </g>
            <path fill-rule="evenodd" d="M221.69,199.77,160,96.92V40h8a8,8,0,0,0,0-16H88a8,8,0,0,0,0,16h8V96.92L34.31,199.77A16,16,0,0,0,48,224H208a16,16,0,0,0,13.72-24.23ZM112,40h32V99.14a7.93,7.93,0,0,0,1.14,4.11L208,208H48L110.86,103.25A7.93,7.93,0,0,0,112,99.14Z" />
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
        .animated .slosh {
            transform-box: view-box;
            transform-origin: 128px 190px;
            animation: slosh 2.6s ease-in-out infinite;
            animation-delay: var(--icon-delay);
        }

        .animated .wave {
            animation: wave 1.3s ease-in-out infinite alternate;
            animation-delay: var(--icon-delay);
        }

        .animated .g {
            transform-origin: 50% 90%;
            animation: wob 2.6s ease-in-out infinite;
            animation-delay: var(--icon-delay);
        }
    }

    @keyframes slosh {
        0%, 100% { transform: rotate(0); }
        30% { transform: rotate(11deg); }
        80% { transform: rotate(-11deg); }
    }

    @keyframes wave {
        from { transform: translateX(-14px); }
        to { transform: translateX(14px); }
    }

    @keyframes wob {
        0%, 100% { transform: rotate(0); }
        25% { transform: rotate(-7deg); }
        75% { transform: rotate(7deg); }
    }
</style>
