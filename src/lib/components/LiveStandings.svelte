<script lang="ts">
	import type { PublicStandingsPayload } from '$lib/public/types';
	export let standings: PublicStandingsPayload;
	const decisions = { HEAD_TO_HEAD: 'Head-to-head', POINTS_FOR: 'Points for', POINTS_AGAINST: 'Points against', COIN_FLIP: 'Recorded coin flip', TIEBREAKER_MATCH: 'Tiebreaker match' };
	let active = 0;
	$: if (active >= standings.divisions.length) active = 0;
	$: current = standings.divisions[active];
	function onKey(event: KeyboardEvent, index: number) {
		const count = standings.divisions.length;
		const next = event.key === 'ArrowRight' ? (index + 1) % count : event.key === 'ArrowLeft' ? (index - 1 + count) % count : event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : -1;
		if (next < 0) return;
		event.preventDefault();
		active = next;
		document.getElementById(`standings-tab-${next}`)?.focus();
	}
</script>

<section aria-label="Round-robin standings">
	<div class="head">
		<div>
			<h2>Round-robin standings</h2>
			<p>Only verified results contribute. Provisional rankings may change.</p>
		</div>
		{#if standings.divisions.length > 1}
			<div class="tabs" role="tablist" aria-label="Division">
				{#each standings.divisions as division, index (division.name)}
					<button id={`standings-tab-${index}`} type="button" role="tab" class="tab" class:on={active === index} aria-selected={active === index} aria-controls="standings-panel" tabindex={active === index ? 0 : -1} on:click={() => (active = index)} on:keydown={event => onKey(event, index)}>{division.name}</button>
				{/each}
			</div>
		{/if}
	</div>
	{#if current}
		<div id="standings-panel" role={standings.divisions.length > 1 ? 'tabpanel' : undefined} aria-labelledby={standings.divisions.length > 1 ? `standings-tab-${active}` : undefined}>
			{#each current.pools as pool}
				{#if pool.standings.length}
					<!-- Keyboard scrolling is needed for the full statistics table on phones. -->
					<!-- svelte-ignore a11y-no-noninteractive-tabindex -->
					<div class="table-scroll" role="region" aria-label={`${current.name}${pool.pool ? ` · ${pool.pool}` : ''} standings`} tabindex="0">
						<table>
							<caption>{current.name}{pool.pool ? ` · ${pool.pool}` : ''}</caption>
							<thead><tr><th scope="col">Rank</th><th scope="col">Team</th><th scope="col" class="c">Played</th><th scope="col" class="c">W</th><th scope="col" class="c">T</th><th scope="col" class="c">L</th><th scope="col" class="r">Points for</th><th scope="col" class="r">Points against</th><th scope="col" class="r">Ranking points</th><th scope="col">Notes</th></tr></thead>
							<tbody>
								{#each pool.standings as row}
									<tr><td class="rank" class:lead={row.rank <= 2}>{row.rank}</td><th scope="row">{row.team.name}{#if row.provisional} <span class="badge">Provisional</span>{/if}</th><td class="c">{row.matchesPlayed}</td><td class="c win">{row.wins}</td><td class="c">{row.ties}</td><td class="c">{row.losses}</td><td class="r">{row.pointsFor}</td><td class="r">{row.pointsAgainst}</td><td class="r">{row.rankingPoints ?? 'Pending'}</td>
										<td class="notes">{#if row.unresolved === 'TIEBREAKER_MATCH_NEEDED'}Tiebreaker match needed.{:else if row.unresolved === 'COIN_FLIP_NEEDED'}Coin flip needed.{/if}{#if row.decidedBy} {decisions[row.decidedBy]}.{/if}</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{:else}<p class="empty">No verified standings yet{pool.pool ? ` for ${pool.pool}` : ''}.</p>{/if}
			{/each}
		</div>
	{:else}<p class="empty">No verified standings yet.</p>{/if}
</section>

<style lang="scss">
	section { min-width: 0; }
	.head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px; margin-bottom: 18px; }
	h2 { margin: 0 0 6px; font-size: 30px; font-weight: 700; color: $dk-text; }
	.head p { margin: 0; font-size: 15px; color: $dk-muted; }
	.tabs { display: flex; flex-wrap: wrap; gap: 8px; }
	.tab { min-height: 44px; padding: 10px 24px; border: 1px solid rgba(0, 224, 0, 0.45); border-radius: $dk-radius-pill; background: transparent; color: $dk-body; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; transition: background 0.2s ease; &:hover { background: rgba(60, 255, 90, 0.08); } &:focus-visible { outline: 3px solid $dk-text; outline-offset: 2px; } &.on { background: $dk-green; border-color: $dk-green; color: $dk-on-green; } }
	.empty { margin: 0 0 20px; color: $dk-muted; }
	.table-scroll { @include dk-card; max-width: 100%; margin-bottom: 20px; overflow-x: auto; border-radius: 18px; &:focus-visible { outline: 2px solid $dk-accent; outline-offset: 2px; } }
	table { width: 100%; min-width: 640px; border-collapse: collapse; font-size: 15px; color: $dk-body; }
	caption { padding: 18px 16px 10px; text-align: left; font-size: 18px; font-weight: 700; color: $dk-text; }
	thead { color: #7fb08b; font-size: 13px; text-transform: uppercase; letter-spacing: 0.06em; }
	th, td { padding: 14px 16px; text-align: left; border-top: 1px solid rgba(0, 224, 0, 0.15); white-space: nowrap; font-variant-numeric: tabular-nums; }
	thead th { padding: 10px 16px; border-top: 0; font-weight: 600; }
	.c { text-align: center; }
	.r { text-align: right; }
	tbody th { font-weight: 700; color: $dk-text; }
	.rank { font-weight: 700; color: $dk-body; &.lead { color: $dk-accent; } }
	.win { color: $dk-accent; font-weight: 700; }
	.badge { margin-left: 8px; padding: 2px 8px; border-radius: 999px; background: rgba(250, 204, 21, 0.15); color: #fde68a; font-size: 12px; font-weight: 600; }
	tbody tr:first-child { background: rgba(60, 255, 90, 0.06); }
	.notes { white-space: normal; min-width: 150px; color: $dk-muted; }
</style>
