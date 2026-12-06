<script lang="ts">
	// Decorative celebration for the past-results page. Rendered inside a
	// position:relative section; fades out on its own after 15s.
	type Burst = { left: string; top: number; color: string; rise: number; delay: number; dur: number; sparks: number; radius: number };
	const bursts: Burst[] = [
		{ left: '14%', top: 224, color: '#7fb2ff', rise: 576, delay: 0, dur: 2.6, sparks: 16, radius: 208 },
		{ left: '86%', top: 192, color: '#f0c75e', rise: 608, delay: 0.7, dur: 2.6, sparks: 16, radius: 198 },
		{ left: '50%', top: 112, color: '#ffffff', rise: 688, delay: 1.3, dur: 2.6, sparks: 12, radius: 135 },
		{ left: '28%', top: 560, color: '#f0c75e', rise: 240, delay: 1.9, dur: 2.8, sparks: 14, radius: 146 },
		{ left: '74%', top: 576, color: '#7fb2ff', rise: 224, delay: 0.4, dur: 2.8, sparks: 14, radius: 156 },
		{ left: '62%', top: 320, color: '#ffb5cb', rise: 480, delay: 2.2, dur: 3.0, sparks: 12, radius: 114 }
	];
</script>

<div class="fw-layer" aria-hidden="true">
	{#each bursts as b}
		<div class="origin" style:left={b.left} style:top="{b.top}px">
			<div class="fw-rocket" style="background:{b.color}; --rise:{b.rise}px; --delay:{b.delay}s; --dur:{b.dur}s"></div>
			<div class="fw-flash" style="background:radial-gradient(circle, {b.color} 0%, transparent 70%); --delay:{b.delay}s; --dur:{b.dur}s"></div>
			{#each Array(b.sparks) as _, i}
				<div class="fw-spark" style="background:{b.color}; --a:{Math.round((360 / b.sparks) * i)}deg; --r:-{b.radius}px; --delay:{b.delay}s; --dur:{b.dur}s"></div>
			{/each}
		</div>
	{/each}
</div>

<style lang="scss">
	.fw-layer { position: absolute; inset: 0; z-index: 50; pointer-events: none; overflow: hidden; animation: fw-out 15s linear forwards; }
	.origin { position: absolute; width: 0; height: 0; }
	.fw-rocket { position: absolute; width: 4px; height: 14px; margin: -7px 0 0 -2px; border-radius: 2px; opacity: 0; animation: fw-rise var(--dur) cubic-bezier(0.3, 0.6, 0.4, 1) infinite; animation-delay: var(--delay); }
	.fw-spark { position: absolute; width: 4px; height: 12px; margin: -6px 0 0 -2px; border-radius: 2px; transform-origin: 50% 50%; opacity: 0; animation: fw-spark var(--dur) cubic-bezier(0.15, 0.7, 0.3, 1) infinite; animation-delay: var(--delay); }
	.fw-flash { position: absolute; width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 50%; opacity: 0; animation: fw-flash var(--dur) ease-out infinite; animation-delay: var(--delay); }
	@keyframes fw-rise { 0% { transform: translateY(var(--rise)); opacity: 0; } 4% { opacity: 1; } 26% { transform: translateY(0); opacity: 1; } 30%, 100% { opacity: 0; } }
	@keyframes fw-spark { 0%, 28% { transform: rotate(var(--a)) translateY(0) scale(1); opacity: 0; } 31% { opacity: 1; } 75% { opacity: 0.9; } 100% { transform: rotate(var(--a)) translateY(var(--r)) scale(0.2); opacity: 0; } }
	@keyframes fw-flash { 0%, 28% { transform: scale(0); opacity: 0; } 31% { transform: scale(1); opacity: 0.9; } 45% { transform: scale(1.6); opacity: 0; } 100% { opacity: 0; } }
	@keyframes fw-out { 0%, 66% { opacity: 1; } 100% { opacity: 0; visibility: hidden; } }
	@media (prefers-reduced-motion: reduce) { .fw-layer { display: none; } }
</style>
