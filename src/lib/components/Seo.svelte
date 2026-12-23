<script lang="ts">
    export let title: string;
    export let description: string;
    export let path: string;
    export let jsonLd: Record<string, unknown> | undefined = undefined;

    const origin = 'https://biobrawl.helix-ed.org';
    const siteName = 'BioBrawl by HelixEd';
    // 1200x630 preview shown when a link is shared.
    const image = origin + '/images/biobrawl-share.jpg';
    const imageAlt = 'BioBrawl, an online biology competition for grades 6–12: Know the biology. Make the call.';

    $: url = origin + path;
    $: jsonLdTag = jsonLd
        ? '<script type="application/ld+json">' +
          JSON.stringify(jsonLd).replace(/</g, '\\u003c') +
          '</' + 'script>'
        : '';
</script>

<svelte:head>
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={url} />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content={siteName} />
    <meta property="og:url" content={url} />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:image" content={image} />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content={imageAlt} />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={title} />
    <meta name="twitter:description" content={description} />
    <meta name="twitter:image" content={image} />
    {#if jsonLdTag}
        {@html jsonLdTag}
    {/if}
</svelte:head>
