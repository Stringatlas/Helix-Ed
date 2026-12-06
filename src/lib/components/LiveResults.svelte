<script lang="ts">
	import Bracket from './Bracket.svelte';
	import LiveStandings from './LiveStandings.svelte';
	import Countdown from './home/Countdown.svelte';
	import { eventStart } from './live/eventStart';
	import { ageLabel, isStale, timeLabels, type LiveState } from '$lib/public/live-client';
	import type { EventSnapshot } from '$lib/public/types';
	import type { EventData } from '$lib/types';
	export let event: EventData | null;
	export let snapshot: EventSnapshot | null = null;
	export let state: LiveState = { bundle: null, unavailable: false, pending: false };
	/** Epoch ms. 0 means unknown (never treated as "before the event"). The page
	 * passes build time until it mounts, so prerender and hydration agree. */
	export let now = 0;
	export let visitorZone = 'America/Los_Angeles';
	let started = false;
	$: stale = isStale(state, now);
	$: labels = state.bundle ? timeLabels(state.bundle.updatedAt, visitorZone) : null;
	$: start = eventStart(event);
	$: preEvent = !snapshot && !state.bundle && !started && now > 0 && start !== null && now < start;
	// Hero schedule rows come from the CMS schedule; the buzzer row uses the event's own date/time.
	const MONTHS: Record<string, string> = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', Jun: 'June', Jul: 'July', Aug: 'August', Sep: 'September', Sept: 'September', Oct: 'October', Nov: 'November', Dec: 'December' };
	const longDate = (when: string) => when.replace(/\b(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\./g, (_, m) => MONTHS[m]);
	const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
	$: presentation = event?.schedule?.find(item => item.when?.trim() && /presentation(?!.*releas)|pitch/i.test(item.label ?? ''));
	$: presentationDate = presentation?.when ? longDate(presentation.when) : '';
	$: presentationNote = (presentation?.note ?? '').split(';')[0].trim();
	const phases = { round_robin: 'Round robin', bracket: 'Elimination bracket', complete: 'Competition complete' };
</script>

<div class="live-page">
	<section class="hero">
		<div class="hero-inner">
			<div>
				<h1>{event ? `${event.name} results` : 'BioBrawl results'}</h1>
				{#if event}
					<div class="schedule">
						<div class="meta">
							<span class="label">Buzzer Challenge</span>
							<span><span class="ico"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><rect x="40" y="40" width="176" height="176" rx="8"></rect><line x1="176" y1="24" x2="176" y2="56"></line><line x1="80" y1="24" x2="80" y2="56"></line><line x1="40" y1="88" x2="216" y2="88"></line></svg></span>{event.date}</span>
							{#if event.time}<span><span class="ico"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><circle cx="128" cy="128" r="96"></circle><polyline points="128 72 128 128 184 128"></polyline></svg></span>{event.time}</span>{/if}
						</div>
						{#if presentation}
							<div class="meta">
								<span class="label">Presentation Challenge</span>
								<span><span class="ico"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><rect x="40" y="40" width="176" height="176" rx="8"></rect><line x1="176" y1="24" x2="176" y2="56"></line><line x1="80" y1="24" x2="80" y2="56"></line><line x1="40" y1="88" x2="216" y2="88"></line></svg></span>{presentationDate}</span>
								<span><span class="ico"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><circle cx="128" cy="128" r="96"></circle><polyline points="128 72 128 128 184 128"></polyline></svg></span>{presentationNote ? cap(presentationNote) : 'Sign up for slots (link TBA)'}</span>
							</div>
						{/if}
					</div>
				{/if}
			</div>
			{#if !snapshot && event && state.bundle}
				<div class="status" class:stale role="status" aria-live="polite">
					<span class="dot" class:live={!stale && state.bundle.status.phase !== 'complete'}></span>
					<div>
						<strong>{stale ? 'Live updates unavailable' : phases[state.bundle.status.phase]}</strong>
						<p>Last updated {ageLabel(state.bundle.updatedAt, now)}.</p>
						{#if labels}<p><time datetime={state.bundle.updatedAt}>{labels.visitor}</time>{labels.event ? ` · Event time: ${labels.event}` : ''}</p>{/if}
						{#if stale}<p>Showing the last successful update. Results may have changed.</p>{/if}
						{#if state.bundle.status.phase === 'complete'}<p>Competition complete. Final results are awaiting publication; live updates will continue.</p>{/if}
					</div>
				</div>
			{/if}
		</div>
	</section>

	<section class="body">
		<div class="wrap">
			{#if snapshot}
				<div class="card archive" role="status">
					<h2>Results archive available</h2>
					<p>The committed archive is available independently of live updates.</p>
					<a class="more" href={`/results/${snapshot.eventID}`}>View permanent results, participation and provenance</a>
				</div>
				{#if snapshot.provenance.unverifiedYear}<p class="note">These historical results have not been independently verified.</p>{/if}
				{#each snapshot.results.divisions as division}
					<section class="card placements"><h2>{division.name} placements</h2><ol>{#each division.places as place}<li value={place.rank}>{place.team}{place.award ? ` · ${place.award}` : ''}</li>{/each}</ol></section>
				{/each}
				{#each snapshot.results.bracketData as division}<Bracket {division} />{/each}
			{:else if !event}
				<p class="card notice">No current competition is scheduled. Past results are available in the navigation.</p>
			{:else}
				{#if preEvent && start !== null}
					<div class="card hero-card" role="status">
						<div class="lead">
							<div class="icon-tile big">
								<svg aria-hidden="true" width="36" height="36" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><circle cx="128" cy="128" r="24"></circle><path d="M80,176a64,64,0,0,1,0-96"></path><path d="M176,80a64,64,0,0,1,0,96"></path><path d="M48,208a112,112,0,0,1,0-160"></path><path d="M208,48a112,112,0,0,1,0,160"></path></svg>
							</div>
							<div>
								<h2>Live Results!</h2>
								<p>Check back in on competition day for standings and brackets updates. Final results will also be posted here after the event.</p>
							</div>
						</div>
						<div class="count">
							<p>Buzzer round starts in</p>
							<div class="count-tiles" aria-hidden="true"><Countdown deadline={new Date(start).toISOString()} on:closed={() => (started = true)} /></div>
						</div>
					</div>
					<div class="trio">
						<div class="card info">
							<div class="icon-tile"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><rect x="32" y="48" width="192" height="160" rx="8"></rect><line x1="32" y1="96" x2="224" y2="96"></line><line x1="32" y1="152" x2="224" y2="152"></line><line x1="96" y1="96" x2="96" y2="208"></line></svg></div>
							<h3>Round-robin standings</h3>
						</div>
						<div class="card info">
							<div class="icon-tile"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><rect x="24" y="40" width="64" height="40" rx="6"></rect><rect x="24" y="176" width="64" height="40" rx="6"></rect><rect x="168" y="108" width="64" height="40" rx="6"></rect><polyline points="88 60 128 60 128 196 88 196"></polyline><line x1="128" y1="128" x2="168" y2="128"></line></svg></div>
							<h3>Elimination bracket</h3>
						</div>
						<div class="card info">
							<div class="icon-tile"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><rect x="32" y="48" width="192" height="120" rx="8"></rect><line x1="128" y1="168" x2="128" y2="208"></line><line x1="88" y1="208" x2="168" y2="208"></line></svg></div>
							<h3>Presentation round</h3>
						</div>
					</div>
				{:else if !state.bundle}
					<div class="card warn" role="status" aria-live="polite">
						<strong>Live results are temporarily unavailable.</strong>
						<p>Final results will be posted here after the event.</p>
						{#if state.pending}<p>Checking for live updates…</p>{/if}
					</div>
				{/if}
				<noscript><p class="note">Live updates require JavaScript. Committed archives remain available through Past competitions.</p></noscript>
				{#if state.bundle}
					<LiveStandings standings={state.bundle.standings} />
					<section aria-label="Elimination bracket" class="brackets"><h2>Elimination bracket</h2>
						{#each state.bundle.bracket.divisions as division (division.division)}<Bracket {division} />{/each}
						{#if !state.bundle.bracket.divisions.length}<p class="note">The elimination bracket is not available yet.</p>{/if}
					</section>
				{/if}
			{/if}
		</div>
	</section>
</div>

<style lang="scss">
	.live-page { min-width: 0; min-height: calc(100vh - 320px); color: $dk-body; background: $dk-page-bg; }
	.hero { padding: 56px 6% 48px; background: $dk-hero-bg; @media (max-width: $mobile-width) { padding: 40px 20px 32px; } }
	.hero-inner { max-width: var(--content-max); margin: 0 auto; display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-end; justify-content: space-between; }
	h1 { margin: 0 0 14px; font-size: 48px; line-height: 1.15; font-weight: 700; color: $dk-text; @media (max-width: $mobile-width) { font-size: 34px; } }
	.schedule { display: flex; flex-direction: column; gap: 12px; }
	.meta { display: flex; flex-wrap: wrap; gap: 10px 24px; align-items: center; font-size: 16px; color: $dk-muted; }
	.label { min-width: 200px; font-size: 14px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: $dk-accent; @media (max-width: $mobile-width) { min-width: 100%; } }
	.meta > span { display: inline-flex; gap: 8px; align-items: center; }
	.ico { display: flex; color: $dk-accent; }
	.status { display: flex; align-items: center; gap: 14px; max-width: 520px; padding: 14px 20px; border-radius: 16px; background: rgba(2, 16, 7, 0.7); border: 1px solid rgba(60, 255, 90, 0.55); }
	.status.stale { border-color: rgba(250, 204, 21, 0.55); }
	.status strong { color: $dk-text; }
	.status p { margin: 2px 0 0; font-size: 14px; color: $dk-muted; }
	.dot { flex: none; width: 12px; height: 12px; border-radius: 50%; background: $dk-accent; }
	.stale .dot { background: #facc15; }
	.dot.live { animation: liveDot 1.6s ease-in-out infinite; }
	@keyframes liveDot { 0%, 100% { box-shadow: 0 0 0 0 rgba(60, 255, 90, 0.6); } 50% { box-shadow: 0 0 0 8px rgba(60, 255, 90, 0); } }
	.body { padding: 48px 6% 96px; @media (max-width: $mobile-width) { padding: 32px 20px 64px; } }
	.wrap { max-width: var(--content-max); margin: 0 auto; display: flex; flex-direction: column; gap: 48px; min-width: 0; }
	.card { @include dk-card; padding: 30px; min-width: 0; @media (max-width: $mobile-width) { padding: 24px 20px; } }
	.card h2 { margin: 0 0 8px; font-size: 28px; font-weight: 700; color: $dk-text; }
	.card p { margin: 0 0 8px; font-size: 16px; line-height: 1.6; color: $dk-muted; }
	.hero-card { border-radius: 28px; padding: 44px; display: flex; flex-wrap: wrap; gap: 40px; align-items: center; justify-content: space-between; @media (max-width: $mobile-width) { padding: 28px 22px; gap: 28px; } }
	.hero-card .lead { display: flex; gap: 22px; align-items: center; flex: 1 1 460px; @media (max-width: $mobile-width) { flex-direction: column; align-items: flex-start; } }
	.hero-card h2 { @media (max-width: $mobile-width) { font-size: 24px; } }
	.hero-card p { font-size: 17px; margin: 0; }
	.count p { margin: 0 0 10px; font-size: 14px; }
	.icon-tile { display: flex; align-items: center; justify-content: center; flex: none; width: 52px; height: 52px; border-radius: 16px; background: rgba(0, 224, 0, 0.1); border: 1px solid rgba(0, 224, 0, 0.35); color: $dk-accent; }
	.icon-tile.big { width: 72px; height: 72px; border-radius: 20px; }
	@media (prefers-reduced-motion: no-preference) { .icon-tile.big { animation: pulse 2.4s ease-in-out infinite; } }
	@keyframes pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(60, 255, 90, 0.45); } 50% { box-shadow: 0 0 0 14px rgba(60, 255, 90, 0); } }
	.trio { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 20px; margin-top: -24px; }
	.info { display: grid; grid-template-columns: auto 1fr; column-gap: 16px; align-items: center; opacity: 0.45; filter: grayscale(1); }
	.info h3 { margin: 0; font-size: 21px; font-weight: 700; color: $dk-text; }
	.more { font-weight: 600; color: $dk-accent; text-decoration: none; &:hover { text-decoration: underline; } &:focus-visible { outline: 2px solid $dk-text; outline-offset: 3px; } }
	.warn { border-color: rgba(250, 204, 21, 0.5); }
	.warn strong { color: #fde68a; font-size: 18px; }
	.warn p { margin: 8px 0 0; }
	.note { margin: 0; padding: 12px 18px; border-radius: 12px; background: rgba(250, 204, 21, 0.1); border: 1px dashed rgba(250, 204, 21, 0.5); color: #fde68a; font-size: 14px; font-weight: 600; }
	.placements ol { margin: 0; padding-left: 24px; color: $dk-body; }
	.placements li { padding: 6px; }
	.brackets { min-width: 0; }
	.brackets h2 { margin: 0 0 18px; font-size: 30px; font-weight: 700; color: $dk-text; }
</style>
