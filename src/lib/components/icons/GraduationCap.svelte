<!--
    Reference icon component (UI-REDESIGN-PLAN.md §1.3). Every icon in this
    folder follows this exact shape: only the <path>s, the motion class and
    its keyframes differ.

    Glyph: Custom / Phosphor-derived, from the HelixEd design
    Motion: cap tosses up and spins.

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
        <svg width={size} height={size} viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" style="overflow: visible" aria-hidden="true" focusable="false">
            <g class="capToss">
                <path d="M48,122V166c12,14,38,38,80,38s68-24,80-38V122L128,164Z" fill="currentColor" stroke="none" opacity="0.2" />
                <path d="M48,124V166c12,14,38,38,80,38s68-24,80-38V124" />
                <path d="M8,96L128,32L248,96L128,160Z" />
                <g class="tassel">
                    <path d="M128,96 L184,124 L184,192">
                        <animate attributeName="d" dur="12s" repeatCount="indefinite" calcMode="linear" keyTimes="0;0.06;0.08;0.1;0.12;0.145;0.165;0.56;0.58;0.6;0.62;0.645;0.665;1" values="M128,96 L184,124 L184,192;M128,96 L184,124 L184,192;M128,96 L176,80 L196,36;M128,96 L128,64 L128,14;M128,96 L80,80 L60,36;M128,96 L72,124 L60,190;M128,96 L72,124 L72,192;M128,96 L72,124 L72,192;M128,96 L80,80 L60,36;M128,96 L128,64 L128,14;M128,96 L176,80 L196,36;M128,96 L184,124 L196,190;M128,96 L184,124 L184,192;M128,96 L184,124 L184,192" />
                    </path>
                    <path d="M184,192 L184.0,222.0" stroke-width="22">
                        <animate attributeName="d" dur="12s" repeatCount="indefinite" calcMode="linear" keyTimes="0;0.06;0.08;0.1;0.12;0.145;0.165;0.56;0.58;0.6;0.62;0.645;0.665;1" values="M184,192 L184.0,222.0;M184,192 L184.0,222.0;M196,36 L208.4,8.7;M128,14 L128.0,-16.0;M60,36 L47.6,8.7;M60,190 L54.6,219.5;M72,192 L72.0,222.0;M72,192 L72.0,222.0;M60,36 L47.6,8.7;M128,14 L128.0,-16.0;M196,36 L208.4,8.7;M196,190 L201.4,219.5;M184,192 L184.0,222.0;M184,192 L184.0,222.0" />
                    </path>
                </g>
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
        .animated .capToss {
            transform-box: view-box;
            transform-origin: 128px 128px;
            animation: capToss 6s linear infinite;
            animation-delay: var(--icon-delay);
        }
    }

    @keyframes capToss {
        0% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        1% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        2% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        3% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        4% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        5% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        6% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        7% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        8% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        9% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        10% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        11% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        12% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        13% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        14% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        15% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        16% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        17% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        18% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        19% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        20% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        21% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        22% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        23% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        24% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        25% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        26% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        27% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        28% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        29% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        30% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        31% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        32% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        33% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        34% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        35% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        36% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        37% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        38% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        39% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        40% { transform: translateY(0.0px) rotate(0.0deg) scale(1.000); }
        41% { transform: translateY(1.3px) rotate(0.0deg) scale(1.000); }
        42% { transform: translateY(5.0px) rotate(0.0deg) scale(1.000); }
        43% { transform: translateY(10.0px) rotate(0.0deg) scale(1.000); }
        44% { transform: translateY(15.0px) rotate(0.0deg) scale(1.000); }
        45% { transform: translateY(18.7px) rotate(0.0deg) scale(1.000); }
        46% { transform: translateY(20.0px) rotate(-0.0deg) scale(1.000); }
        47% { transform: translateY(19.0px) rotate(-1.5deg) scale(0.990); }
        48% { transform: translateY(16.0px) rotate(-6.1deg) scale(0.979); }
        49% { transform: translateY(11.2px) rotate(-13.7deg) scale(0.969); }
        50% { transform: translateY(5.0px) rotate(-24.1deg) scale(0.960); }
        51% { transform: translateY(-2.2px) rotate(-37.2deg) scale(0.951); }
        52% { transform: translateY(-10.0px) rotate(-52.7deg) scale(0.943); }
        53% { transform: translateY(-17.8px) rotate(-70.4deg) scale(0.937); }
        54% { transform: translateY(-25.0px) rotate(-90.0deg) scale(0.931); }
        55% { transform: translateY(-31.2px) rotate(-111.1deg) scale(0.926); }
        56% { transform: translateY(-36.0px) rotate(-133.4deg) scale(0.923); }
        57% { transform: translateY(-39.0px) rotate(-156.5deg) scale(0.921); }
        58% { transform: translateY(-40.0px) rotate(-180.0deg) scale(0.920); }
        59% { transform: translateY(-39.0px) rotate(-203.5deg) scale(0.921); }
        60% { transform: translateY(-36.2px) rotate(-226.6deg) scale(0.923); }
        61% { transform: translateY(-31.8px) rotate(-248.9deg) scale(0.926); }
        62% { transform: translateY(-26.0px) rotate(-270.0deg) scale(0.931); }
        63% { transform: translateY(-19.2px) rotate(-289.6deg) scale(0.937); }
        64% { transform: translateY(-12.0px) rotate(-307.3deg) scale(0.943); }
        65% { transform: translateY(-4.8px) rotate(-322.8deg) scale(0.951); }
        66% { transform: translateY(2.0px) rotate(-335.9deg) scale(0.960); }
        67% { transform: translateY(7.8px) rotate(-346.3deg) scale(0.969); }
        68% { transform: translateY(12.2px) rotate(-353.9deg) scale(0.979); }
        69% { transform: translateY(15.0px) rotate(-358.5deg) scale(0.990); }
        70% { transform: translateY(16.0px) rotate(-360.0deg) scale(1.000); }
        71% { transform: translateY(15.6px) rotate(-360.0deg) scale(1.000); }
        72% { transform: translateY(14.5px) rotate(-360.0deg) scale(1.000); }
        73% { transform: translateY(12.7px) rotate(-360.0deg) scale(1.000); }
        74% { transform: translateY(10.5px) rotate(-360.0deg) scale(1.000); }
        75% { transform: translateY(8.0px) rotate(-360.0deg) scale(1.000); }
        76% { transform: translateY(5.5px) rotate(-360.0deg) scale(1.000); }
        77% { transform: translateY(3.3px) rotate(-360.0deg) scale(1.000); }
        78% { transform: translateY(1.5px) rotate(-360.0deg) scale(1.000); }
        79% { transform: translateY(0.4px) rotate(-360.0deg) scale(1.000); }
        80% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        81% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        82% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        83% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        84% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        85% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        86% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        87% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        88% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        89% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        90% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        91% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        92% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        93% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        94% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        95% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        96% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        97% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        98% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        99% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
        100% { transform: translateY(0.0px) rotate(-360.0deg) scale(1.000); }
    }
</style>
