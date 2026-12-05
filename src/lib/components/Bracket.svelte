<script lang="ts">
	import type { PublicBracketDivision } from '$lib/public/types';
	import { bracketView } from '$lib/public/bracket-view';
	import BracketMatch from './BracketMatch.svelte';

	export let division: PublicBracketDivision;
	let fullTree = false;
	$: view = bracketView(division);
</script>

<section class="bracket" aria-label={`${division.division} elimination bracket`}>
	<h3>{division.division}</h3>
	{#if division.provisional}<p>Provisional bracket</p>{/if}
	{#if division.finalUnresolved}<p>The final is awaiting resolution.</p>{/if}
	{#if division.champion}<p><strong>Champion:</strong> {division.champion.name}</p>{/if}
	{#if division.runnerUp}<p><strong>Runner-up:</strong> {division.runnerUp.name}</p>{/if}
	<button class="view-toggle" type="button" aria-pressed={fullTree} on:click={() => fullTree = !fullTree}>
		{fullTree ? 'View by round' : 'View full bracket'}
	</button>
	<div class="rounds" class:full-tree={fullTree}>
		{#each view.groups as group (group.round)}
			<details open={group.round === view.currentRound}>
				<summary>Round {group.round} · {[...new Set(group.matches.map(match => match.label))].join(' / ')}</summary>
				<div class="round-matches">
					{#each group.matches as match (match.id)}<BracketMatch {match} />{/each}
				</div>
			</details>
		{/each}
	</div>
	<!-- Keyboard focus lets readers scroll a wide bracket with arrow keys. -->
	<!-- svelte-ignore a11y-no-noninteractive-tabindex -->
	<div class="tree-scroll" class:full-tree={fullTree} tabindex="0" role="region" aria-label="Full bracket, scroll horizontally">
		<div class="tree" style:width={`${view.width}px`} style:height={`${view.height}px`}>
			<svg width={view.width} height={view.height} aria-hidden="true">
				{#each view.edges as edge}<path d={edge.path} class:loser={edge.kind === 'LOSER'} />{/each}
			</svg>
			<span class="lane" style:top="0px">Winners bracket</span>
			<span class="lane" style:top="780px">Losers bracket · dashed lines show losing teams</span>
			{#each view.nodes as node (node.match.id)}
				<div class="node" data-slot={node.match.id} style:left={`${node.x}px`} style:top={`${node.y + 20}px`}>
					<BracketMatch match={node.match} />
				</div>
			{/each}
		</div>
	</div>
</section>

<style lang="scss">
	.bracket { margin: 0 0 $spacing-xl; min-width: 0; color: $dk-body; }
	h3 { margin: 0 0 12px; font-size: 22px; font-weight: 700; color: $dk-text; }
	p { margin: 0 0 8px; color: $dk-muted; }
	p strong { color: $dk-text; }
	.view-toggle { display: none; min-height: 44px; padding: 10px 24px; border: 1px solid rgba(0, 224, 0, 0.45); border-radius: $dk-radius-pill; background: transparent; color: $dk-body; font: inherit; font-weight: 600; margin-bottom: 16px; cursor: pointer; &:hover { background: rgba(60, 255, 90, 0.08); } &:focus-visible { outline: 3px solid $dk-text; outline-offset: 2px; } }
	.rounds { display: none; }
	.tree-scroll { overflow-x: auto; border: 1px solid $dk-card-border; border-radius: $dk-radius-card; background: $dk-card; &:focus-visible { outline: 2px solid $dk-accent; outline-offset: 2px; } }
	.tree { position: relative; }
	svg { position: absolute; inset: 20px 0 0; overflow: visible; }
	path { fill: none; stroke: rgba(60, 255, 90, 0.5); stroke-width: 1.5; }
	path.loser { stroke-dasharray: 5 5; }
	.node { position: absolute; width: 240px; }
	.lane { position: absolute; left: 24px; font-size: 13px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #7fb08b; }
	.round-matches { display: grid; gap: 12px; padding: 12px 0; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }
	summary { cursor: pointer; font-weight: 600; padding: 14px 0; color: $dk-text; }
	details { border-bottom: 1px solid rgba(0, 224, 0, 0.15); }
	@media (max-width: $mobile-width) {
		.view-toggle, .rounds { display: block; }
		.tree-scroll { display: none; }
		.tree-scroll.full-tree { display: block; }
		.rounds.full-tree { display: none; }
	}
</style>
