<script lang="ts">
	import type { PublicBracketMatch } from '$lib/public/types';
	import { sourceLabel, statusLabel } from '$lib/public/bracket-view';
	export let match: PublicBracketMatch;
</script>

<article class="match" class:active={match.status === 'in_progress'} aria-label={`${match.id}: ${match.label}`}>
	<header><strong>{match.id}</strong><span class:live={match.status === 'in_progress'}>{#if match.status === 'in_progress'}<i class="dot"></i>{/if}{statusLabel[match.status]}</span></header>
	{#each ['top', 'bottom'] as side}
		{@const top = side === 'top'}
		{@const team = top ? match.teamTop : match.teamBottom}
		{@const seed = top ? match.seedTop : match.seedBottom}
		{@const known = top ? match.topKnown : match.bottomKnown}
		{@const source = top ? match.topSource : match.bottomSource}
		<div class="team-row" class:winner={team && match.winner?.id === team.id}>
			<span class="seed" aria-label={seed ? `Seed ${seed}` : undefined}>{seed ?? '·'}</span>
			<span class="team-name" title={team?.name}>{team?.name ?? (known ? 'No team' : sourceLabel(source))}</span>
			{#if match.verified && match.status === 'final'}
				<strong class="score">{top ? match.scoreTop : match.scoreBottom}</strong>
			{/if}
			<small>{sourceLabel(source)}</small>
		</div>
	{/each}
	{#if match.status === 'walkover' && match.winner}<small class="outcome">{match.winner.name} advances</small>{/if}
</article>

<style lang="scss">
	.match { box-sizing: border-box; height: 180px; padding: 10px 12px; border: 1px solid $dk-card-border; border-radius: 14px; background: rgba(2, 16, 7, 0.9); color: $dk-body; }
	.match.active { border-color: rgba(60, 255, 90, 0.7); box-shadow: 0 0 24px rgba(0, 224, 0, 0.25); }
	header { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; margin-bottom: 6px; color: #7fb08b; font-weight: 600; }
	header strong { color: $dk-body; }
	header span { display: inline-flex; align-items: center; gap: 6px; }
	header span.live { color: $dk-accent; }
	.dot { width: 7px; height: 7px; border-radius: 50%; background: $dk-accent; animation: liveDot 1.6s ease-in-out infinite; }
	@keyframes liveDot { 0%, 100% { box-shadow: 0 0 0 0 rgba(60, 255, 90, 0.6); } 50% { box-shadow: 0 0 0 8px rgba(60, 255, 90, 0); } }
	@media (prefers-reduced-motion: reduce) { .dot { animation: none; } }
	.team-row { display: grid; grid-template-columns: 22px 1fr auto; gap: 2px 6px; padding: 5px 0; min-height: 60px; }
	.team-row + .team-row { border-top: 1px solid rgba(0, 224, 0, 0.12); }
	.team-name { font-size: 14px; line-height: 1.25; color: $dk-text; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow-wrap: anywhere; }
	.winner .team-name { font-weight: 700; color: $dk-accent; }
	.seed { font-size: 12px; color: #7fb08b; }
	.score { font-size: 14px; color: $dk-text; font-variant-numeric: tabular-nums; }
	small { grid-column: 2 / 4; font-size: 11px; line-height: 1.2; color: #9fbfa8; }
	.outcome { display: block; }
</style>
