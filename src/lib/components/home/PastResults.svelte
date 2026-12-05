<script lang="ts">
	import { reveal } from "$lib/actions/reveal";
	import type { PublicPlace } from "$lib/public/types";

	/** Merged legacy + snapshot archives from +page.server.ts, newest first. */
	export let archives: {
		kind: "snapshot" | "legacy";
		eventID: string;
		year: number;
		divisions: { name: string; places: PublicPlace[] }[];
	}[] = [];

	/**
	 * The archive JSON has no team/student counts, no school names and no
	 * notable facts, and events.json has no `postEventData` for past years.
	 * Until that data exists, these values come from the design copy.
	 * Replace with data as soon as it is available.
	 */
	const SUMMARY: Record<string, string> = {
		"2026": "12 teams · 42 students · including a middle school team from Minnesota",
		"2025": "14 teams · 57 students · separate middle and high school divisions · teams from California and Maryland",
		"2024": "8 teams · about 35 students · 3 schools",
	};
	/** School/state per `${year}:${team}`, from the design copy (not in the archives). */
	const SCHOOL: Record<string, string> = {
		"2025:Taurine": "Mission San Jose HS",
		"2025:Caudates": "Montgomery Blair HS, Maryland",
		"2025:Red Queens": "Lynbrook HS",
		"2024:Thiamine": "BASIS Independent Silicon Valley (MS)",
		"2024:Riboflavin": "BASIS Independent Silicon Valley (MS)",
		"2024:Niacin": "BASIS Independent Silicon Valley (MS)",
		"2026:Wayzata": "Wayzata Central MS, Minnesota",
	};

	function ordinal(n: number): string {
		const s = ["th", "st", "nd", "rd"];
		const v = n % 100;
		return n + (s[(v - 20) % 10] || s[v] || s[0]);
	}

	$: years = archives.map((a) => {
		const places = a.divisions.flatMap((d) =>
			d.places.map((p) => ({
				label:
					a.divisions.length > 1 || d.name !== "Overall"
						? `${ordinal(p.rank)} · ${d.name}`
						: ordinal(p.rank),
				team: p.team,
				school: SCHOOL[`${a.eventID}:${p.team}`] ?? "",
			})),
		);
		return { id: a.eventID, summary: SUMMARY[a.eventID] ?? "", places };
	});

	let selected = archives[0]?.eventID ?? "";
	let tabEls: HTMLButtonElement[] = [];

	function select(i: number, focus = false) {
		selected = years[i].id;
		if (focus) tabEls[i]?.focus();
	}
	function onKeydown(e: KeyboardEvent, i: number) {
		const n = years.length;
		let next = -1;
		if (e.key === "ArrowRight") next = (i + 1) % n;
		else if (e.key === "ArrowLeft") next = (i - 1 + n) % n;
		else if (e.key === "Home") next = 0;
		else if (e.key === "End") next = n - 1;
		if (next < 0) return;
		e.preventDefault();
		select(next, true);
	}
</script>

<section id="results" class="results" aria-labelledby="results-title">
	<div class="inner">
		<h2 id="results-title" class="title">Past results</h2>

		<div class="tabs" role="tablist" aria-label="Competition year">
			{#each years as y, i (y.id)}
				<button
					type="button"
					role="tab"
					class="tab"
					class:on={selected === y.id}
					id="results-tab-{y.id}"
					aria-selected={selected === y.id}
					aria-controls="results-panel-{y.id}"
					tabindex={selected === y.id ? 0 : -1}
					bind:this={tabEls[i]}
					on:click={() => select(i)}
					on:keydown={(e) => onKeydown(e, i)}>{y.id}</button
				>
			{/each}
		</div>

		{#each years as y (y.id)}
			<div
				role="tabpanel"
				id="results-panel-{y.id}"
				aria-labelledby="results-tab-{y.id}"
				hidden={selected !== y.id}
			>
				{#if y.summary}<p class="summary">{y.summary}</p>{/if}
				<ol class="places">
					{#each y.places.slice(0, 5) as p, i}
						<li class="place" use:reveal={{ delay: i * 60 }}>
							<span class="label">{p.label}</span>
							<strong class="team">{p.team}</strong>
							{#if p.school}<span class="school">{p.school}</span>{/if}
						</li>
					{/each}
				</ol>
			</div>
		{/each}

		{#if selected}
			<p class="more">
				<a href="/results/{selected}">Full results and brackets →</a>
			</p>
		{/if}
	</div>
</section>

<style lang="scss">
	.results {
		@include dk-section($band: true);
	}
	.inner {
		max-width: var(--content-max);
		margin: 0 auto;
	}
	.title {
		@include dk-section-title(center);
	}
	.tabs {
		display: flex;
		gap: 10px;
		justify-content: center;
		flex-wrap: wrap;
		margin-bottom: 36px;
	}
	.tab {
		font: inherit;
		font-size: 15px;
		font-weight: 600;
		padding: 8px 22px;
		border-radius: $dk-radius-pill;
		border: 1px solid $dk-card-border;
		background: transparent;
		color: $dk-muted;
		cursor: pointer;
		transition: background 0.2s ease, color 0.2s ease;

		&:hover {
			color: $dk-text;
		}
		&.on {
			background: $dk-accent;
			border-color: $dk-accent;
			color: $dk-on-green;
		}
		&:focus-visible {
			outline: 2px solid $dk-green-border;
			outline-offset: 3px;
		}
	}
	.summary {
		text-align: center;
		margin: 0 0 24px;
		font-size: 16px;
		color: $dk-muted;
	}
	.places {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 16px;

		@media (max-width: $mobile-width) {
			grid-template-columns: 1fr;
		}
	}
	.place {
		background: $dk-card;
		border: 1px solid $dk-card-border;
		border-radius: $dk-radius-tile;
		padding: 22px;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	.label {
		font-size: 13px;
		font-weight: 600;
		color: $dk-accent;
	}
	.team {
		font-size: 20px;
		color: $dk-text;
	}
	.school {
		font-size: 14px;
		color: $dk-muted;
	}
	.more {
		text-align: center;
		margin: 28px 0 0;

		a {
			font-weight: 600;
			font-size: 16px;
			color: $dk-accent;

			&:focus-visible {
				outline: 2px solid $dk-green-border;
				outline-offset: 3px;
			}
		}
	}
</style>
