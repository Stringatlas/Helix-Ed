<script lang="ts">
    import Navbar from "$lib/components/Navbar.svelte";
    import Footer from "$lib/components/Footer.svelte";
    import PipetteCursor from "$lib/components/PipetteCursor.svelte";

    import { page } from "$app/stores";
    import { derived } from "svelte/store";
    import { onMount } from "svelte";
    import "$lib/styles/pipette-cursor.css";

    const isBioBrawl = derived(page, ($page) => {
        return $page.url.pathname.startsWith("/bio-brawl");
    });

    // The redesign's micropipette cursor covers the whole homepage, nav and
    // footer included, as in the design. PipetteCursor draws it; the CSS
    // cursor in pipette-cursor.css is the no-JS fallback.
    $: isHome = $page.url.pathname === "/";

    onMount(() => {
        document.title = "Helix-Ed";
    });
</script>

{#if isHome}
    <PipetteCursor />
{/if}

<div class:pipette={isHome}>
    <section id="nav">
        <Navbar />
    </section>

    <main>
        <slot></slot>
    </main>

    <section id="footer">
        <Footer />
    </section>
</div>

<style lang="scss">
    #nav {
        position: fixed;
        top: 0;
        z-index: 1000;
        width: 100%;
    }

    :global(section[id]) {
        scroll-margin-top: $nav-height;
    }

    main {
        min-height: calc(100vh - $nav-height);
    }

    * {
        margin: 0;
        padding: 0;
    }

    // Global reduced-motion guard (UI-REDESIGN-PLAN.md §1.2). JS-driven motion
    // must additionally check matchMedia itself.
    @media (prefers-reduced-motion: reduce) {
        :global(*),
        :global(*::before),
        :global(*::after) {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
        }
    }

    main {
        // background: radial-gradient(circle at center, darken($background-color, 100%) 0%, $background-color 100%) !important;
        margin: 0;
        margin-top: $nav-height;
        color: $text-color;
    }
</style>
