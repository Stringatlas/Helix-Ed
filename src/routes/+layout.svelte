<script lang="ts">
    import Navbar from "$lib/components/Navbar.svelte";
    import Footer from "$lib/components/Footer.svelte";

    import JsonLd from "$lib/components/JsonLd.svelte";
    import { page } from "$app/stores";
    import { onMount } from "svelte";
    import { seedUICopy } from "$lib/stores/stores";
    import "$lib/styles/pipette-cursor.css";
    import type { LayoutData } from "./$types";

    export let data: LayoutData;

    onMount(() => seedUICopy(data.uiCopy));

    // The redesign's micropipette cursor covers the whole homepage, nav and
    // footer included, as in the design.
    $: isHome = $page.url.pathname === "/";
</script>

<JsonLd data={{
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "HelixEd",
    alternateName: "Helix-Ed",
    description: "Online summer science courses and the BioBrawl biology competition for grades 6–12, run by university students.",
    url: "https://helix-ed.org/",
    logo: "https://helix-ed.org/logo.png",
    sameAs: [
        "https://www.instagram.com/realhelixed",
        "https://www.linkedin.com/company/102697298/",
        "https://www.facebook.com/profile.php?id=61563365050376",
    ],
}} />

<div class:pipette={isHome}>
    <section id="nav">
        <Navbar featuredSubjects={data.uiCopy.featuredSubjects} />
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
        min-height: calc(100svh - $nav-height);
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
