<script lang="ts">
    import { page } from "$app/stores";
    import Seo from "$lib/components/Seo.svelte";
    import StatePanel from "$lib/components/course/StatePanel.svelte";

    // Only a real 404 gets noindex, as in the root +error.svelte.
    $: notFound = $page.status === 404;
</script>

<Seo
    title={notFound ? "Course Not Found | HelixEd" : "Something Went Wrong | HelixEd"}
    description={notFound ? "Sorry, we couldn't find that course at HelixEd." : "This page didn't load."}
    noindex={notFound}
/>

<StatePanel>
    {notFound ? "Course not found" : "Something went wrong"}
    <svelte:fragment slot="body">
        {#if notFound}
            Sorry, we couldn't find a course with the identifier: <strong>{$page.params.slug}</strong>
        {:else}
            This page didn't load. Try again in a minute, and contact us if it keeps happening.
        {/if}
    </svelte:fragment>
    <svelte:fragment slot="actions">
        <a class="primary" href="/enroll">View all courses</a>
        <a class="ghost" href="/contact">Contact us</a>
    </svelte:fragment>
</StatePanel>
