<script lang="ts">
    import Footer from "$lib/components/Footer.svelte";
    import BioBrawlNavbar from "$lib/components/Navbar.svelte";
    import "../global.scss";
    import "$lib/pipette-cursor.css";
    import type { LayoutData } from "./$types";
    export let data: LayoutData;
    
</script>

<div class="app-layout pipette">
    <BioBrawlNavbar events={data.events} />
    
    <main class="main-content">
        <slot></slot>
    </main>
    
    <Footer latestResultsYear={data.latestResultsYear} />
</div>

<style lang="scss">
    .app-layout {
        min-height: 100svh;
        display: flex;
        flex-direction: column;
    }

    .main-content {
        flex: 1;
        width: 100%;
    }
</style>
