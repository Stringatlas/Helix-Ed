<script lang="ts">
    import { page } from "$app/stores";

    export let title: string;
    export let description: string;
    // 1200x630 preview shown when a link is shared.
    const shareImage = "https://helix-ed.org/images/helixed-share.jpg";
    export let image = shareImage;
    export let noindex = false;

    $: canonical = `https://helix-ed.org${$page.url.pathname === "/" ? "/" : $page.url.pathname}`;
</script>

<svelte:head>
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={canonical} />
    {#if noindex}
        <meta name="robots" content="noindex, follow" />
    {/if}

    <meta property="og:type" content="website" />
    <meta property="og:url" content={canonical} />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:image" content={image} />
    {#if image === shareImage}
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="HelixEd: online summer science courses and BioBrawl, for grades 6–12" />
    {/if}
    <meta property="og:site_name" content="HelixEd" />
    <meta property="og:locale" content="en_US" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={title} />
    <meta name="twitter:description" content={description} />
    <meta name="twitter:image" content={image} />
</svelte:head>
