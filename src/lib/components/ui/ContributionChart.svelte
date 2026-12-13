<script lang="ts">
	import characterMapLarge from '$lib/data/characterMapLarge';
	import characterMapSmall from '$lib/data/characterMapSmall';

	interface Props {
		word?: string;
	}

	let { word = '' }: Props = $props();

	const WEEKS = 52;
	const DAYS = 7;
	const MAX_CHARACTERS = 14;

	interface ChartTheme {
		id: string;
		colors?: string[];
		symbols?: string[];
	}

	const THEMES: ChartTheme[] = [
		{ id: 'green', colors: ['#0e4429', '#006d32', '#26a641', '#39d353'] },
		{ id: 'blue', colors: ['#1e3a8a', '#1d4ed8', '#3b82f6', '#60a5fa'] },
		{ id: 'orange', colors: ['#7c2d12', '#9a3412', '#ea580c', '#fb923c'] },
		{ id: 'purple', colors: ['#4c1d95', '#6d28d9', '#8b5cf6', '#a78bfa'] },
		{ id: 'red', colors: ['#7f1d1d', '#b91c1c', '#ef4444', '#f87171'] },
		{ id: 'yellow', colors: ['#715c00', '#a28300', '#d4ab00', '#f7c600'] },
		{ id: 'emoji', symbols: ['😁', '😍', '😎', '🤩'] }
	];

	const MONTH_LABELS = [
		'Jan',
		'Feb',
		'Mar',
		'Apr',
		'May',
		'Jun',
		'Jul',
		'Aug',
		'Sep',
		'Oct',
		'Nov',
		'Dec'
	];

	function computeActiveSquares(text: string): Set<string> {
		const nonSpaceCount = text.replace(/\s/g, '').length;
		const charWidthLarge = 5,
			charSpacingLarge = 2;
		const charWidthSmall = 3,
			charSpacingSmall = 1;
		const maxCharsLarge = Math.floor(WEEKS / (charWidthLarge + charSpacingLarge));
		const isSmall = nonSpaceCount > maxCharsLarge;
		const charMap: Record<string, number[][]> = isSmall ? characterMapSmall : characterMapLarge;
		const charWidth = isSmall ? charWidthSmall : charWidthLarge;
		const charSpacing = isSmall ? charSpacingSmall : charSpacingLarge;

		const activeSet = new Set<string>();
		let startX = 0;

		for (const char of text) {
			if (char === ' ') {
				startX += charSpacing;
			} else {
				const grid = charMap[char] || [];
				for (let row = 0; row < grid.length; row++) {
					for (let col = 0; col < grid[row].length; col++) {
						if (grid[row][col] === 1) {
							activeSet.add(`${startX + col},${row}`);
						}
					}
				}
				startX += charWidth + charSpacing;
			}
		}
		return activeSet;
	}

	let inputText = $state(word || 'HELLO');
	let chartStyle = $state('green');
	let errorMessage = $state('');

	const activeTheme = $derived(THEMES.find((t) => t.id === chartStyle) || THEMES[0]);
	const activeSet = $derived(computeActiveSquares(inputText));
	const codeSnippet = $derived(
		`const arr = [${inputText
			.split('')
			.map((c) => `'${c}'`)
			.join(', ')}];`
	);

	function handleInputChange(e: Event & { currentTarget: HTMLInputElement }) {
		const raw = e.currentTarget.value.toUpperCase();
		const filtered = raw.replace(/[^A-Z0-9\s]/g, '');

		if (filtered.length < raw.length) {
			errorMessage = 'Only letters, numbers, and spaces allowed';
			e.currentTarget.value = inputText;
			return;
		}
		const nonSpaceCount = filtered.replace(/\s/g, '').length;
		if (nonSpaceCount > MAX_CHARACTERS) {
			errorMessage = `Maximum ${MAX_CHARACTERS} characters`;
			e.currentTarget.value = inputText;
			return;
		}
		errorMessage = '';
		inputText = filtered;
	}
</script>

<div class="flex items-center font-sans text-gray-300 p-4 md:p-0 github-scrollbar">
	<div class="flex flex-col lg:flex-row gap-6 md:gap-10 max-w-6xl w-full flex-shrink-0">
		<!-- Main content -->
		<div class="flex-1 space-y-4 min-w-0">
			<div class="space-y-2">
				<h2 class="text-base md:text-lg font-medium text-(--text-light)">
					Type below to generate a personalised graph
				</h2>
				<input
					type="text"
					placeholder="Type something"
					value={inputText}
					oninput={handleInputChange}
					class="w-full border border-(--border-light) rounded-md py-3 px-4 text-(--text-light)
						bg-transparent focus:outline-none placeholder:text-(--text-gray)
						focus:ring-1 focus:ring-gray-500 transition-all"
				/>
				<div class="h-5">
					{#if errorMessage}
						<p class="text-red-500 text-xs font-medium animate-pulse">{errorMessage}</p>
					{:else}
						<p class="text-xs text-gray-500">
							{MAX_CHARACTERS - inputText.replace(/\s/g, '').length}/{MAX_CHARACTERS} characters remaining
						</p>
					{/if}
				</div>
			</div>

			<!-- Chart card -->
			<div class="border border-(--border-light) rounded-xl p-4 md:p-8 overflow-hidden">
				<div class="overflow-x-auto pb-4 scrollbar-hide">
					<div class="inline-block min-w-max">
						<div class="grid mb-3 ml-10" style={`grid-template-columns: repeat(${WEEKS}, 1fr)`}>
							{#each MONTH_LABELS as m}
								<span class="text-[10px] text-gray-500 col-span-4">{m}</span>
							{/each}
						</div>

						<div class="flex gap-4">
							<div class="flex flex-col justify-between text-[10px] text-gray-500 py-1 h-[95px]">
								<span>Mon</span><span>Wed</span><span>Fri</span>
							</div>

							<div class="grid gap-[3px]" style={`grid-template-columns: repeat(${WEEKS}, 1fr)`}>
								{#each Array.from({ length: WEEKS }) as _, x}
									<div class="grid grid-rows-7 gap-[3px]">
										{#each Array.from({ length: DAYS }) as _, y}
											{@const active = activeSet.has(`${x},${y}`)}
											{@const colorIdx = (x + y) % 4}
											{@const color = active && activeTheme.colors ? activeTheme.colors[colorIdx] : undefined}
											{@const symbol = active && activeTheme.symbols ? activeTheme.symbols[colorIdx] : undefined}
											<div
												class="w-[11px] h-[11px] rounded-[2px] flex items-center justify-center bg-(--pixel)"
												style:background-color={color}
											>
												{#if active && symbol}
													<span class="text-[9px] select-none">{symbol}</span>
												{/if}
											</div>
										{/each}
									</div>
								{/each}
							</div>
						</div>
					</div>
				</div>

				<!-- Footer -->
				<div
					class="mt-6 flex flex-col md:flex-row justify-between items-start md:items-center border-t border-gray-800 pt-4 gap-4"
				>
					<code class="text-[10px] md:text-[11px] text-(--text-gray) font-mono break-all">
						{codeSnippet}
					</code>
					<div
						class="flex items-center gap-2 text-[10px] text-gray-500 uppercase tracking-wider self-end md:self-auto"
					>
						<span>Less</span>
						<div class="flex gap-[3px] items-center">
							<div class="w-[11px] h-[11px] bg-(--pixel) rounded-[1px]"></div>
							{#if activeTheme.colors}
								{#each activeTheme.colors as c}
									<div class="w-[11px] h-[11px] rounded-[1px]" style:background-color={c}></div>
								{/each}
							{/if}
							{#if activeTheme.symbols}
								{#each activeTheme.symbols as s}
									<span class="text-[11px] leading-none">{s}</span>
								{/each}
							{/if}
						</div>
						<span>More</span>
					</div>
				</div>
			</div>
		</div>

		<!-- Theme selector sidebar -->
		<div
			class="flex flex-row lg:flex-col flex-wrap lg:flex-nowrap gap-3 md:gap-4 lg:mt-16 justify-center items-center"
		>
			{#each THEMES as theme (theme.id)}
				<button
					onclick={() => (chartStyle = theme.id)}
					class={`p-2 rounded-lg transition-all border cursor-pointer ${
						chartStyle === theme.id
							? 'bg-(--pixel) border-(--border-light) shadow-xl scale-110'
							: 'hover:bg-(--pixel) border-transparent opacity-70 hover:opacity-100'
					}`}
				>
					<div class="flex gap-[2px]">
						{#if theme.colors}
							{#each theme.colors as c}
								<div class="w-4 h-3 rounded-[1px]" style:background-color={c}></div>
							{/each}
						{:else if theme.symbols}
							<div class="flex gap-0.5">
								{#each theme.symbols as s}
									<span class="text-xs md:text-sm">{s}</span>
								{/each}
							</div>
						{/if}
					</div>
				</button>
			{/each}
		</div>
	</div>
</div>
