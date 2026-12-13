<script lang="ts">
	import { fly } from 'svelte/transition';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { buildSandboxSrcDoc } from '$lib/components/sakupilot/sandboxUtils';
	import type { CanvasPayload } from '$lib/components/sakupilot/CodePlayground.svelte';

	const CANVAS_AI_ACTIONS = [
		{
			label: 'Polish the look',
			prompt:
				'Upgrade this interactive UI with smoother animations, better glassmorphism/styling, and micro-interactions.'
		},
		{
			label: 'Add features',
			prompt:
				'Add more interactive controls, state feedback, and useful features to this sandbox demo.'
		},
		{
			label: 'Make responsive',
			prompt: 'Optimize this layout so it adapts seamlessly across both mobile and desktop screens.'
		}
	];

	interface Props {
		canvasData: CanvasPayload | null;
		onClose: () => void;
		onSendPrompt?: (prompt: string) => void;
	}

	let { canvasData, onClose, onSendPrompt }: Props = $props();

	let code = $state(canvasData?.code || '');
	let viewMode = $state<'preview' | 'code' | 'split'>('preview');
	let viewport = $state<'desktop' | 'mobile'>('desktop');
	let iframeKey = $state(0);
	let copied = $state(false);

	$effect(() => {
		if (canvasData?.code) {
			code = canvasData.code;
			iframeKey += 1;
		}
	});

	const srcDoc = $derived(buildSandboxSrcDoc(code, canvasData?.language || 'html'));
	const hasEdited = $derived(canvasData ? code !== canvasData.code : false);

	function handleCopy() {
		navigator.clipboard?.writeText(code);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}
</script>

{#if canvasData}
	<aside
		transition:fly={{ x: 40, duration: 250 }}
		class="fixed inset-0 z-40 lg:static lg:z-auto flex flex-col w-full lg:w-[50%] xl:w-[54%] h-full border-l border-(--border-light) bg-[#0d1117] text-[#e6edf3] shadow-2xl"
	>
		<!-- Top Bar -->
		<div
			class="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#161b22] border-b border-[#30363d] shrink-0"
		>
			<div class="flex items-center gap-2.5 min-w-0">
				<span
					class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
				>
					<Icon name="HiOutlineSparkles" size={15} />
				</span>
				<div class="min-w-0">
					<h3 class="text-sm font-medium text-white truncate">{canvasData.title || 'Canvas'}</h3>
				</div>
			</div>

			<div class="flex items-center gap-1.5">
				<div class="flex items-center rounded-lg bg-[#0d1117] p-0.5 border border-[#30363d] text-xs">
					<button
						type="button"
						onclick={() => (viewMode = 'preview')}
						class={`flex items-center gap-1 px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
							viewMode === 'preview'
								? 'bg-emerald-500/20 text-emerald-400 font-medium'
								: 'text-[#8b949e] hover:text-white'
						}`}
					>
						<Icon name="FiPlay" size={11} />
						<span>Preview</span>
					</button>
					<button
						type="button"
						onclick={() => (viewMode = 'split')}
						class={`hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
							viewMode === 'split'
								? 'bg-blue-500/20 text-blue-400 font-medium'
								: 'text-[#8b949e] hover:text-white'
						}`}
					>
						<Icon name="FiColumns" size={11} />
						<span>Split</span>
					</button>
					<button
						type="button"
						onclick={() => (viewMode = 'code')}
						class={`flex items-center gap-1 px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
							viewMode === 'code'
								? 'bg-[#21262d] text-white font-medium'
								: 'text-[#8b949e] hover:text-white'
						}`}
					>
						<Icon name="FiCode" size={11} />
						<span>Code</span>
					</button>
				</div>

				{#if viewMode !== 'code'}
					<div class="hidden sm:flex items-center rounded-lg bg-[#0d1117] p-0.5 border border-[#30363d]">
						<button
							type="button"
							onclick={() => (viewport = 'desktop')}
							title="Desktop viewport"
							class={`p-1.5 rounded-md cursor-pointer ${
								viewport === 'desktop' ? 'bg-[#21262d] text-white' : 'text-[#8b949e]'
							}`}
						>
							<Icon name="FiMonitor" size={13} />
						</button>
						<button
							type="button"
							onclick={() => (viewport = 'mobile')}
							title="Mobile viewport"
							class={`p-1.5 rounded-md cursor-pointer ${
								viewport === 'mobile' ? 'bg-[#21262d] text-white' : 'text-[#8b949e]'
							}`}
						>
							<Icon name="FiSmartphone" size={13} />
						</button>
					</div>
				{/if}

				<button
					type="button"
					onclick={() => (iframeKey += 1)}
					title="Reload Preview"
					class="p-1.5 rounded-lg text-[#8b949e] hover:bg-[#30363d] hover:text-white transition-colors cursor-pointer"
				>
					<Icon name="FiRefreshCw" size={14} />
				</button>

				{#if hasEdited}
					<button
						type="button"
						onclick={() => (code = canvasData.code)}
						title="Reset changes"
						class="p-1.5 rounded-lg text-amber-400 hover:bg-[#30363d] transition-colors cursor-pointer"
					>
						<Icon name="FiRotateCcw" size={14} />
					</button>
				{/if}

				<button
					type="button"
					onclick={handleCopy}
					title="Copy Code"
					class="p-1.5 rounded-lg text-[#8b949e] hover:bg-[#30363d] hover:text-white transition-colors cursor-pointer"
				>
					{#if copied}
						<Icon name="FiCheck" size={14} class="text-emerald-400" />
					{:else}
						<Icon name="FiCopy" size={14} />
					{/if}
				</button>

				<button
					type="button"
					onclick={onClose}
					title="Close Canvas"
					class="p-1.5 rounded-lg text-[#8b949e] hover:bg-[#30363d] hover:text-white transition-colors cursor-pointer"
				>
					<Icon name="FiX" size={16} />
				</button>
			</div>
		</div>

		<!-- Main Workspace Area -->
		<div class="flex-1 flex min-h-0 overflow-hidden bg-[#090d11]">
			{#if viewMode === 'code' || viewMode === 'split'}
				<div
					class={`flex flex-col min-h-0 border-r border-[#30363d] ${
						viewMode === 'split' ? 'w-1/2' : 'w-full'
					}`}
				>
					<div class="px-3.5 py-1.5 bg-[#161b22]/60 border-b border-[#30363d] text-[11px] text-[#8b949e] flex justify-between">
						<span>Code</span>
						<span class="font-mono">{canvasData.language || 'html'}</span>
					</div>
					<textarea
						bind:value={code}
						spellcheck={false}
						class="flex-1 w-full p-4 bg-[#0d1117] text-[#e6edf3] font-mono text-[13px] leading-relaxed resize-none outline-none"
					></textarea>
				</div>
			{/if}

			{#if viewMode === 'preview' || viewMode === 'split'}
				<div
					class={`flex flex-col items-center justify-center p-2 sm:p-4 min-h-0 overflow-auto ${
						viewMode === 'split' ? 'w-1/2' : 'w-full'
					}`}
				>
					<div
						class={`h-full transition-all duration-300 rounded-xl overflow-hidden border border-[#30363d] bg-[#0d1117] shadow-xl ${
							viewport === 'mobile' ? 'w-[375px] max-w-full' : 'w-full'
						}`}
					>
						{#key iframeKey}
							<iframe
								title="SakuPilot Split Canvas"
								srcdoc={srcDoc}
								sandbox="allow-scripts"
								class="w-full h-full border-0 bg-[#0d1117]"
							></iframe>
						{/key}
					</div>
				</div>
			{/if}
		</div>

		<!-- Bottom AI Iteration Bar -->
		{#if onSendPrompt}
			<div
				class="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#161b22] border-t border-[#30363d] shrink-0"
			>
				<span class="text-[11px] font-medium text-[#8b949e] flex items-center gap-1.5">
					<Icon name="HiOutlineSparkles" class="text-emerald-400" />
					Ask AI
				</span>
				<div class="flex flex-wrap items-center gap-1.5">
					{#each CANVAS_AI_ACTIONS as action (action.label)}
						<button
							type="button"
							onclick={() => onSendPrompt(action.prompt)}
							class="px-2.5 py-1 rounded-lg bg-[#21262d] hover:bg-emerald-500/20 text-[#c9d1d9] hover:text-emerald-400 border border-[#30363d] hover:border-emerald-500/30 text-[11px] font-medium transition-colors cursor-pointer"
						>
							{action.label}
						</button>
					{/each}
				</div>
			</div>
		{/if}
	</aside>
{/if}
