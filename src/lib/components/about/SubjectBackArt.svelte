<!--
    Per-subject line drawing for the back of a team card, ported from the design
    prototype. Sits at the bottom of the card back, behind the text. Bio has no
    drawing here: its cell sketch is a ::after on the card back (TeamCard).
-->
<script lang="ts">
    import { onMount } from "svelte";

    export let kind: "bio" | "chem" | "physics" | "math" | "econ" | "cs";

    // SMIL motion ignores CSS, so reduced-motion is handled here.
    let still = false;
    onMount(() => {
        still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    });
</script>

{#if kind === "cs"}
<svg class="deco" viewBox="0 0 237 150" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><rect x="12" y="62" width="213" height="84" rx="8" fill="#fff" fill-opacity=".55" stroke="#6d8f64" stroke-width="1.4"></rect><path d="M12 80h213" stroke="#6d8f64" stroke-width="1"></path><circle cx="24" cy="71" r="2.6" fill="#89aa80"></circle><circle cx="33" cy="71" r="2.6" fill="#bdd2b6" stroke="#6d8f64" stroke-width=".8"></circle><circle cx="42" cy="71" r="2.6" fill="#bdd2b6" stroke="#6d8f64" stroke-width=".8"></circle><g font-family="ui-monospace,Menlo,Consolas,monospace" font-size="10" fill="#6d8f64"><text x="22" y="97">$ git commit -m "hi"</text><text x="22" y="111" fill-opacity=".7">[main 4f2a9c1] hi</text><text x="22" y="125">$ <tspan class="cur">▌</tspan></text></g></svg>
{:else if kind === "math"}
<svg class="deco" viewBox="0 0 237 150" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><g transform="translate(11.2 3.9) scale(.85)"><g fill="none" stroke="#89aa80" stroke-width="1" stroke-opacity=".8"><rect x="118.45" y="119.03" width="1.69" height="1.69"></rect><rect x="120.13" y="119.03" width="1.69" height="1.69"></rect><rect x="118.45" y="120.72" width="3.37" height="3.37"></rect><rect x="113.39" y="119.03" width="5.06" height="5.06"></rect><rect x="113.39" y="110.61" width="8.43" height="8.43"></rect><rect x="121.82" y="110.61" width="13.48" height="13.48"></rect><rect x="113.39" y="124.09" width="21.91" height="21.91"></rect><rect x="78.00" y="110.61" width="35.39" height="35.39"></rect><rect x="78.00" y="53.30" width="57.30" height="57.30"></rect><rect x="135.30" y="53.30" width="92.70" height="92.70"></rect></g><path class="spiral" pathLength="100" d="M228.00 146.00 A92.70 92.70 0 0 0 135.30 53.30 A57.30 57.30 0 0 0 78.00 110.61 A35.39 35.39 0 0 0 113.39 146.00 A21.91 21.91 0 0 0 135.30 124.09 A13.48 13.48 0 0 0 121.82 110.61 A8.43 8.43 0 0 0 113.39 119.03 A5.06 5.06 0 0 0 118.45 124.09 A3.37 3.37 0 0 0 121.82 120.72 A1.69 1.69 0 0 0 120.13 119.03 A1.69 1.69 0 0 0 118.45 120.72" fill="none" stroke="#6d8f64" stroke-width="2.2" stroke-linecap="round"></path></g></svg>
{:else if kind === "physics"}
<svg class="deco" viewBox="0 0 237 150" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><g transform="translate(168 92)" fill="none" stroke="#6d8f64" stroke-width="1.6">
   <ellipse rx="50" ry="18" transform="rotate(30)"></ellipse><ellipse rx="50" ry="18" transform="rotate(-30)"></ellipse><ellipse rx="50" ry="18" transform="rotate(90)" stroke-opacity=".6"></ellipse></g>
   <circle cx="168" cy="92" r="7" fill="#bdd2b6" stroke="#6d8f64" stroke-width="1.6"></circle>
   <g transform="rotate(30 168 92)">{#if !still}<circle r="3.5" fill="#008a00" fill-opacity=".75"><animateMotion dur="14s" repeatCount="indefinite" path="M218 92 a50 18 0 1 0 -100 0 a50 18 0 1 0 100 0"></animateMotion></circle>{/if}</g>
   <g transform="rotate(-30 168 92)">{#if !still}<circle r="3.5" fill="#008a00" fill-opacity=".75"><animateMotion dur="18s" repeatCount="indefinite" path="M118 92 a50 18 0 1 1 100 0 a50 18 0 1 1 -100 0"></animateMotion></circle>{/if}</g></svg>
{:else if kind === "chem"}
<svg class="deco molecule" viewBox="0 0 237 150" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><g class="mol"><g transform="translate(-54.6 -19) scale(1.1)"><line x1="120.0" y1="92.0" x2="137.3" y2="102.0" stroke="#6d8f64" stroke-width="1.8" stroke-linecap="round"></line><line x1="137.3" y1="102.0" x2="137.3" y2="122.0" stroke="#6d8f64" stroke-width="1.8" stroke-linecap="round"></line><line x1="137.3" y1="122.0" x2="120.0" y2="132.0" stroke="#6d8f64" stroke-width="1.8" stroke-linecap="round"></line><line x1="120.0" y1="132.0" x2="102.7" y2="122.0" stroke="#6d8f64" stroke-width="1.8" stroke-linecap="round"></line><line x1="102.7" y1="122.0" x2="102.7" y2="102.0" stroke="#6d8f64" stroke-width="1.8" stroke-linecap="round"></line><line x1="102.7" y1="102.0" x2="120.0" y2="92.0" stroke="#6d8f64" stroke-width="1.8" stroke-linecap="round"></line><line x1="120.7" y1="97.2" x2="132.4" y2="104.0" stroke="#6d8f64" stroke-width="1.4" stroke-linecap="round"></line><line x1="132.4" y1="120.0" x2="120.7" y2="126.8" stroke="#6d8f64" stroke-width="1.4" stroke-linecap="round"></line><line x1="106.9" y1="118.8" x2="106.9" y2="105.2" stroke="#6d8f64" stroke-width="1.4" stroke-linecap="round"></line><line x1="137.3" y1="102.0" x2="156.3" y2="95.8" stroke="#6d8f64" stroke-width="1.8" stroke-linecap="round"></line><line x1="156.3" y1="95.8" x2="168.1" y2="112.0" stroke="#6d8f64" stroke-width="1.8" stroke-linecap="round"></line><line x1="154.8" y1="100.9" x2="162.8" y2="111.9" stroke="#6d8f64" stroke-width="1.4" stroke-linecap="round"></line><line x1="168.1" y1="112.0" x2="160.5" y2="122.5" stroke="#6d8f64" stroke-width="1.8" stroke-linecap="round"></line><line x1="149.7" y1="126.0" x2="137.3" y2="122.0" stroke="#6d8f64" stroke-width="1.8" stroke-linecap="round"></line><line x1="156.3" y1="95.8" x2="173.7" y2="85.8" stroke="#6d8f64" stroke-width="1.8" stroke-linecap="round"></line><line x1="173.7" y1="85.8" x2="191.0" y2="95.8" stroke="#6d8f64" stroke-width="1.8" stroke-linecap="round"></line><line x1="191.0" y1="95.8" x2="208.3" y2="85.8" stroke="#6d8f64" stroke-width="1.8" stroke-linecap="round"></line><polygon points="190.2,95.8 191.8,95.8 194.2,106.8 187.8,106.8" fill="#6d8f64"></polygon><line x1="205.7" y1="85.8" x2="205.7" y2="72.8" stroke="#6d8f64" stroke-width="1.8" stroke-linecap="round"></line><line x1="210.9" y1="85.8" x2="210.9" y2="72.8" stroke="#6d8f64" stroke-width="1.5" stroke-linecap="round"></line><line x1="208.3" y1="85.8" x2="218.7" y2="91.8" stroke="#6d8f64" stroke-width="1.8" stroke-linecap="round"></line><text x="156.3" y="133.2" text-anchor="middle" font-family="Montserrat, sans-serif" font-size="11" font-weight="700" fill="#6d8f64">NH</text><text x="191.0" y="122.8" text-anchor="middle" font-family="Montserrat, sans-serif" font-size="11" font-weight="700" fill="#6d8f64">NH₂</text><text x="208.3" y="65.8" text-anchor="middle" font-family="Montserrat, sans-serif" font-size="11" font-weight="700" fill="#6d8f64">O</text><text x="226.6" y="100.8" text-anchor="middle" font-family="Montserrat, sans-serif" font-size="11" font-weight="700" fill="#6d8f64">OH</text></g></g></svg>
{:else if kind === "econ"}
<svg class="deco" viewBox="0 0 237 150" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><g transform="translate(222 130) scale(1.4) translate(-222 -130)"><g stroke="#6d8f64" stroke-width="1.5" stroke-opacity=".6"><line x1="122" y1="128" x2="222" y2="128"></line><line x1="122" y1="128" x2="122" y2="70"></line></g><line x1="138" y1="128" x2="138" y2="131" stroke="#6d8f64" stroke-width="1" stroke-opacity=".6"></line><line x1="154" y1="128" x2="154" y2="131" stroke="#6d8f64" stroke-width="1" stroke-opacity=".6"></line><line x1="170" y1="128" x2="170" y2="131" stroke="#6d8f64" stroke-width="1" stroke-opacity=".6"></line><line x1="186" y1="128" x2="186" y2="131" stroke="#6d8f64" stroke-width="1" stroke-opacity=".6"></line><line x1="202" y1="128" x2="202" y2="131" stroke="#6d8f64" stroke-width="1" stroke-opacity=".6"></line><line x1="218" y1="128" x2="218" y2="131" stroke="#6d8f64" stroke-width="1" stroke-opacity=".6"></line><path d="M126 122 L144 120 L160 116 L176 117 L192 110 L216 104" fill="none" stroke="#89aa80" stroke-width="2.1" stroke-dasharray="4 3"></path><path d="M126 118 L144 110 L160 113 L176 100 L192 103 L216 82" fill="none" stroke="#6d8f64" stroke-width="2.6" stroke-linejoin="round"></path><circle r="3.6" cx={still ? 216 : 0} cy={still ? 82 : 0} fill="#fff" stroke="#008a00" stroke-width="2">{#if !still}<animateMotion dur="12s" repeatCount="indefinite" keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="linear" path="M126 118 L144 110 L160 113 L176 100 L192 103 L216 82"></animateMotion>{/if}</circle></g></svg>
{/if}

<style lang="scss">
    svg {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        width: 100%;
        height: 120px;
        z-index: 0;
        opacity: 0.75;
        pointer-events: none;
        overflow: visible;
    }
    .spiral {
        stroke-dasharray: 0.01 100;
        animation: sbSpiral 14s ease-in-out infinite;
    }
    @keyframes sbSpiral {
        0% {
            stroke-dasharray: 0.01 100;
        }
        45%,
        55% {
            stroke-dasharray: 100 100;
        }
        100% {
            stroke-dasharray: 0.01 100;
        }
    }
    .mol {
        animation: sbMol 9s ease-in-out infinite;
    }
    @keyframes sbMol {
        0%,
        100% {
            transform: translateY(0);
        }
        50% {
            transform: translateY(-4px);
        }
    }
    .cur {
        animation: sbBlink 1.2s steps(1) infinite;
    }
    @keyframes sbBlink {
        50% {
            opacity: 0;
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .spiral {
            animation: none;
            stroke-dasharray: 100 100;
        }
        .mol,
        .cur {
            animation: none;
        }
    }
</style>
