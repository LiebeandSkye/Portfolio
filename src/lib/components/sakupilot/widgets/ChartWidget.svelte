<script lang="ts">
	import WidgetCard from './WidgetCard.svelte';
	import WidgetTitle from './WidgetTitle.svelte';
	import { CHART_COLORS } from './styles';

	interface ChartPoint {
		label: string;
		value: number;
	}

	interface Props {
		chartType?: 'bar' | 'donut' | 'line';
		title?: string;
		unit?: string;
		points?: ChartPoint[];
	}

	let { chartType = 'bar', title = '', unit = '', points = [] }: Props = $props();

	const numberFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });
	const formatNumber = (n: number) => numberFormat.format(n);

	const barMax = $derived(Math.max(...points.map((p) => p.value), 0) || 1);

	const donutData = $derived.by(() => {
		const sum = points.reduce((acc, p) => acc + p.value, 0);
		const total = points.reduce((acc, p) => acc + Math.max(p.value, 0), 0) || 1;
		let cumulative = 0;
		const slices = points.map((p, i) => {
			const pct = (Math.max(p.value, 0) / total) * 100;
			const slice = {
				...p,
				pct,
				offset: cumulative,
				color: CHART_COLORS[i % CHART_COLORS.length]
			};
			cumulative += pct;
			return slice;
		});
		return { sum, slices };
	});

	const lineData = $derived.by(() => {
		const W = 600;
		const H = 150;
		const PAD = 12;
		const values = points.map((p) => p.value);
		const min = Math.min(...values);
		const max = Math.max(...values);
		const span = max - min || 1;
		const coords = points.map((p, i) => ({
			x: PAD + (i * (W - PAD * 2)) / Math.max(1, points.length - 1),
			y: H - PAD - ((p.value - min) / span) * (H - PAD * 2),
			...p
		}));
		const path = coords.map((c) => `${c.x},${c.y}`).join(' ');
		const area = `${PAD},${H - PAD} ${path} ${W - PAD},${H - PAD}`;
		return { W, H, coords, path, area };
	});

	const icon = $derived(chartType === 'line' ? 'trend' : 'activity');
</script>

{#if points.length > 0}
	<WidgetCard>
		{#if title || unit}
			<WidgetTitle {icon}>
				{title}
				{#snippet aside()}
					{#if unit}
						<span class="text-xs text-(--text-gray)">{unit}</span>
					{/if}
				{/snippet}
			</WidgetTitle>
		{/if}

		{#if chartType === 'donut'}
			<div class="flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
				<div class="relative h-36 w-36 shrink-0">
					<svg
						viewBox="0 0 42 42"
						class="h-full w-full -rotate-90"
						role="img"
						aria-label="Share of total"
					>
						<circle cx="21" cy="21" r="15.9155" fill="none" stroke="var(--pixel)" stroke-width="5" />
						{#each donutData.slices as s (s.label)}
							<circle
								cx="21"
								cy="21"
								r="15.9155"
								fill="none"
								stroke={s.color}
								stroke-width="5"
								stroke-dasharray={`${Math.max(s.pct - 0.6, 0)} ${100 - Math.max(s.pct - 0.6, 0)}`}
								stroke-dashoffset={-s.offset}
							/>
						{/each}
					</svg>
					<div class="absolute inset-0 flex flex-col items-center justify-center">
						<span class="text-lg font-semibold leading-none text-(--text-light)">
							{formatNumber(donutData.sum)}
						</span>
						{#if unit}
							<span class="mt-1 text-[11px] text-(--text-gray)">{unit}</span>
						{/if}
					</div>
				</div>
				<ul class="flex w-full min-w-0 flex-1 flex-col gap-2">
					{#each donutData.slices as s (s.label)}
						<li class="flex items-center gap-2.5 text-sm">
							<span class="h-2.5 w-2.5 shrink-0 rounded-full" style:background={s.color}></span>
							<span class="min-w-0 flex-1 truncate text-(--text-light)">{s.label}</span>
							<span class="shrink-0 text-xs tabular-nums text-(--text-gray)">
								{Math.round(s.pct)}%
							</span>
						</li>
					{/each}
				</ul>
			</div>
		{:else if chartType === 'line'}
			<div>
				<svg
					viewBox={`0 0 ${lineData.W} ${lineData.H}`}
					class="w-full overflow-visible"
					role="img"
					aria-label="Trend"
				>
					<polygon points={lineData.area} fill="var(--sucess)" opacity="0.1" />
					<polyline
						points={lineData.path}
						fill="none"
						stroke="var(--sucess)"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
					{#each lineData.coords as c (c.label)}
						<circle
							cx={c.x}
							cy={c.y}
							r="3.5"
							fill="var(--pixel2)"
							stroke="var(--sucess)"
							stroke-width="2"
						>
							<title>{`${c.label}: ${formatNumber(c.value)}${unit ? ` ${unit}` : ''}`}</title>
						</circle>
					{/each}
				</svg>
				<div class="mt-2 flex justify-between gap-1 text-xs text-(--text-gray)">
					{#each points as p (p.label)}
						<span class="min-w-0 flex-1 truncate text-center first:text-left last:text-right">
							{p.label}
						</span>
					{/each}
				</div>
			</div>
		{:else}
			<div class="flex h-44 items-end gap-2 sm:gap-3">
				{#each points as p, i (`${p.label}-${i}`)}
					{@const height = Math.max(4, (Math.max(p.value, 0) / barMax) * 100)}
					<div
						class="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
						title={`${p.label}: ${formatNumber(p.value)}${unit ? ` ${unit}` : ''}`}
					>
						<span class="text-xs tabular-nums text-(--text-light)">{formatNumber(p.value)}</span>
						<div
							class="w-full max-w-14 rounded-t-lg bg-(--sucess) opacity-85 transition-all duration-500 ease-out"
							style:height={`${height}%`}
						></div>
						<span class="w-full truncate text-center text-xs text-(--text-gray)">{p.label}</span>
					</div>
				{/each}
			</div>
		{/if}
	</WidgetCard>
{/if}
