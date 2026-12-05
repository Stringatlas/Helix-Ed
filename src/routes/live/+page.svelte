<script lang="ts">
	import { onMount } from 'svelte';
	import Seo from '$lib/components/Seo.svelte';
	import LiveResults from '$lib/components/LiveResults.svelte';
	import { createLiveClient, type LiveState } from '$lib/public/live-client';
	import type { PageData } from './$types';
	export let data: PageData;
	let state: LiveState = { bundle: null, unavailable: false, pending: false };
	// Build time until mounted: identical in prerendered HTML and hydration.
	let now = data.builtAt;
	let visitorZone = 'America/Los_Angeles';
	onMount(() => {
		now = Date.now();
		if (!data.event || data.snapshot) return;
		visitorZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
		const client = createLiveClient(data.event.eventID, value => { state = value; now = Date.now(); });
		client.start();
		// Age keeps increasing during an outage, even if no response arrives.
		const clock = setInterval(() => { now = Date.now(); }, 5000);
		return () => { clearInterval(clock); client.stop(); };
	});
</script>

<Seo
	title="{data.event?.name ?? 'BioBrawl'} Live Results"
	description="Verified BioBrawl standings and elimination brackets, with update status and permanent results archives."
	path="/live"
/>

<LiveResults event={data.event} snapshot={data.snapshot} {state} {now} {visitorZone} />
