<!--
    Reference icon component (UI-REDESIGN-PLAN.md §1.3). Every icon in this
    folder follows this exact shape: only the <path>s, the motion class and
    its keyframes differ.

    Glyph: Custom / Phosphor-derived, from the HelixEd design
    Motion: flame flicker and rising sparks.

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
            <path d="M184,120v61.65a8,8,0,0,1-2.34,5.65l-34.35,34.35a8,8,0,0,1-13.57-4.53L128,176ZM136,72H74.35a8,8,0,0,0-5.65,2.34L34.35,108.69a8,8,0,0,0,4.53,13.57L80,128Z" opacity="0.2" />
            <path d="M223.85,47.12a16,16,0,0,0-15-15c-12.58-.75-44.73.4-71.41,27.07L132.69,64H74.36A15.91,15.91,0,0,0,63,68.68L28.7,103a16,16,0,0,0,9.07,27.16l38.47,5.37,44.21,44.21,5.37,38.49a15.94,15.94,0,0,0,10.78,12.92,16.11,16.11,0,0,0,5.1.83A15.91,15.91,0,0,0,153,227.3L187.32,193A15.91,15.91,0,0,0,192,181.64V123.31l4.77-4.77C223.45,91.86,224.6,59.71,223.85,47.12ZM74.36,80h42.33L77.16,119.52,40,114.34Zm74.41-9.45a76.65,76.65,0,0,1,59.11-22.47,76.46,76.46,0,0,1-22.42,59.16L128,164.68,91.32,128ZM176,181.64,141.67,216l-5.19-37.17L176,139.31Z" />
            <g class="sparks">
                <line class="spark" x1="58" y1="198" x2="30.1" y2="220.7" stroke="currentColor" stroke-width="10.5" stroke-linecap="round" style="--dx:-64px;--dy:52px;animation-delay:-0s" />
                <line class="spark" x1="58" y1="198" x2="42.7" y2="222.4" stroke="currentColor" stroke-width="8.4" stroke-linecap="round" style="--dx:-44px;--dy:70px;animation-delay:-0.35s" />
                <line class="spark" x1="58" y1="198" x2="33.5" y2="207.9" stroke="currentColor" stroke-width="7.7" stroke-linecap="round" style="--dx:-74px;--dy:30px;animation-delay:-0.7s" />
                <line class="spark" x1="58" y1="198" x2="35.5" y2="222.9" stroke="currentColor" stroke-width="9.8" stroke-linecap="round" style="--dx:-56px;--dy:62px;animation-delay:-1.05s" />
                <line class="spark" x1="58" y1="198" x2="48.3" y2="222.6" stroke="currentColor" stroke-width="7.7" stroke-linecap="round" style="--dx:-30px;--dy:76px;animation-delay:-1.4s" />
                <line class="spark" x1="58" y1="198" x2="31.0" y2="213.6" stroke="currentColor" stroke-width="9.1" stroke-linecap="round" style="--dx:-80px;--dy:46px;animation-delay:-1.75s" />
            </g>
            <g class="flame">
                <path d="M40,216c37.65,0,50.69-19.69,54.56-28.18L68.18,161.44C59.69,165.31,40,178.35,40,216Z" opacity="0.35" />
                <path class="flameCore" d="M40,216c37.65,0,50.69-19.69,54.56-28.18L68.18,161.44C59.69,165.31,40,178.35,40,216Z" opacity="0.6" />
                <path d="M101.84,191.14C97.34,201,82.29,224,40,224a8,8,0,0,1-8-8c0-42.29,23-57.34,32.86-61.85a8,8,0,0,1,6.64,14.56c-6.43,2.93-20.62,12.36-23.12,38.91,26.55-2.5,36-16.69,38.91-23.12a8,8,0,1,1,14.56,6.64Z" />
            </g>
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
        .animated .spark {
            transform-box: fill-box;
            transform-origin: center;
            opacity: 0;
            animation: spark 2.1s ease-out infinite;
            animation-delay: var(--icon-delay);
        }

        .animated .flame {
            transform-box: view-box;
            transform-origin: 84px 172px;
            animation: flame 1.4s ease-in-out infinite;
            animation-delay: var(--icon-delay);
        }

        .animated .flameCore {
            transform-box: view-box;
            transform-origin: 84px 172px;
            animation: flameCore .45s ease-in-out infinite alternate;
            animation-delay: var(--icon-delay);
        }
    }

    @keyframes spark {
        0% { transform: translate(0,0) scale(1); opacity: 0; }
        10% { opacity: 1; }
        100% { transform: translate(var(--dx),var(--dy)) scale(.2); opacity: 0; }
    }

    @keyframes flame {
        0% { transform: rotate(0) scale(1); }
        12% { transform: rotate(-4deg) scale(1.12,.94); }
        25% { transform: rotate(3deg) scale(.9,1.08); }
        37% { transform: rotate(-2deg) scale(1.16); }
        50% { transform: rotate(4deg) scale(.86,.96); }
        62% { transform: rotate(-3deg) scale(1.08,1.12); }
        75% { transform: rotate(2deg) scale(.94); }
        87% { transform: rotate(-4deg) scale(1.14,1.02); }
        100% { transform: rotate(0) scale(1); }
    }

    @keyframes flameCore {
        from { transform: scale(.55); opacity: .85; }
        to { transform: scale(.8); opacity: .35; }
    }
</style>
