<script lang="ts">
	import type { PublicStandingsPayload } from '$lib/public/types';
	export let standings: PublicStandingsPayload;
	const decisions = { HEAD_TO_HEAD: 'Head-to-head', POINTS_FOR: 'Points for', POINTS_AGAINST: 'Points against', COIN_FLIP: 'Recorded coin flip', TIEBREAKER_MATCH: 'Tiebreaker match' };
</script>

<section aria-label="Round-robin standings">
	<h2>Round-robin standings</h2>
	<p>Only verified results contribute. Provisional rankings may change.</p>
	{#each standings.divisions as division}
		<h3>{division.name}</h3>
		{#each division.pools as pool}
			{#if pool.pool}<h4>{pool.pool}</h4>{/if}
			{#if pool.standings.length}
				<!-- Keyboard scrolling is needed for the full statistics table on phones. -->
				<!-- svelte-ignore a11y-no-noninteractive-tabindex -->
				<div class="table-scroll" role="region" aria-label={`${division.name}${pool.pool ? ` · ${pool.pool}` : ''} standings`} tabindex="0">
					<table>
						<caption>{division.name}{pool.pool ? ` · ${pool.pool}` : ''} round-robin standings</caption>
						<thead><tr><th scope="col">Rank</th><th scope="col">Team</th><th scope="col">Played</th><th scope="col">W</th><th scope="col">T</th><th scope="col">L</th><th scope="col">Points for</th><th scope="col">Points against</th><th scope="col">Ranking points</th><th scope="col">Notes</th></tr></thead>
						<tbody>
							{#each pool.standings as row}
								<tr><td>{row.rank}</td><th scope="row">{row.team.name}</th><td>{row.matchesPlayed}</td><td>{row.wins}</td><td>{row.ties}</td><td>{row.losses}</td><td>{row.pointsFor}</td><td>{row.pointsAgainst}</td><td>{row.rankingPoints ?? 'Pending'}</td>
									<td>{#if row.provisional}Provisional. {/if}{#if row.unresolved === 'TIEBREAKER_MATCH_NEEDED'}Tiebreaker match needed.{:else if row.unresolved === 'COIN_FLIP_NEEDED'}Coin flip needed.{/if}{#if row.decidedBy}{decisions[row.decidedBy]}.{/if}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{:else}<p>No verified standings yet.</p>{/if}
		{/each}
	{/each}
	{#if !standings.divisions.length}<p>No verified standings yet.</p>{/if}
</section>

<style lang="scss">
	section { min-width: 0; }
	h2 { margin: 0 0 6px; font-size: 30px; font-weight: 700; color: $dk-text; }
	section > p { margin: 0 0 18px; font-size: 15px; color: $dk-muted; }
	h3 { margin: 28px 0 12px; font-size: 22px; font-weight: 700; color: $dk-text; }
	h4 { margin: 0 0 10px; font-size: 16px; font-weight: 600; color: $dk-accent; }
	.table-scroll { @include dk-card; max-width: 100%; margin-bottom: 20px; overflow-x: auto; border-radius: 18px; &:focus-visible { outline: 2px solid $dk-accent; outline-offset: 2px; } }
	table { width: 100%; min-width: 640px; border-collapse: collapse; font-size: 15px; color: $dk-body; }
	caption { padding: 18px 16px 10px; text-align: left; font-size: 18px; font-weight: 700; color: $dk-text; }
	thead { color: #7fb08b; font-size: 13px; text-transform: uppercase; letter-spacing: 0.06em; }
	th, td { padding: 14px 16px; text-align: left; border-top: 1px solid rgba(0, 224, 0, 0.15); white-space: nowrap; font-variant-numeric: tabular-nums; }
	thead th { padding: 10px 16px; border-top: 0; font-weight: 600; }
	tbody th { font-weight: 700; color: $dk-text; }
	tbody td:first-child { font-weight: 700; color: $dk-accent; }
	tbody tr:first-child { background: rgba(60, 255, 90, 0.06); }
	td:last-child { white-space: normal; min-width: 150px; color: $dk-muted; }
</style>
