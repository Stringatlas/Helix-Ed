<script lang="ts">
    // Catches every error without a closer +error.svelte: a mistyped address, and
    // server errors, which must not tell the visitor the page doesn't exist. Only a
    // real 404 gets noindex: a passing failure must not remove a good page from Google.
    import { page } from "$app/stores";
    import Seo from "$lib/components/Seo.svelte";
    import StatePanel from "$lib/components/course/StatePanel.svelte";

    $: notFound = $page.status === 404;
</script>

<Seo
    title={notFound ? "Page Not Found | HelixEd" : "Something Went Wrong | HelixEd"}
    description={notFound ? "This page doesn't exist on helix-ed.org." : "This page didn't load."}
    noindex={notFound}
/>

<StatePanel>
    {notFound ? "Page not found" : "Something went wrong"}
    <svelte:fragment slot="body">
        {#if notFound}
            This page may have moved, or the address may have a typo.
        {:else}
            This page didn't load. Try again in a minute, and contact us if it keeps happening.
        {/if}
    </svelte:fragment>
    <svelte:fragment slot="actions">
        <a class="primary" href="/">Go to homepage</a>
        {#if notFound}
            <a class="ghost" href="/enroll">View all courses</a>
        {:else}
            <a class="ghost" href="/contact">Contact us</a>
        {/if}
    </svelte:fragment>
</StatePanel>
