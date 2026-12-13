<script lang="ts">
	import { slide } from 'svelte/transition';
	import { portal } from '$lib/actions/portal';
	import Icon from '$lib/components/ui/Icon.svelte';
	import {
		buildSandboxSrcDoc,
		isJsConsoleRunnable,
		isVisualPreviewable
	} from '$lib/components/sakupilot/sandboxUtils';

	import Prism from 'prismjs';
	import 'prismjs/components/prism-javascript';
	import 'prismjs/components/prism-jsx';
	import 'prismjs/components/prism-typescript';
	import 'prismjs/components/prism-tsx';
	import 'prismjs/components/prism-python';
	import 'prismjs/components/prism-bash';
	import 'prismjs/components/prism-json';
	import 'prismjs/components/prism-css';
	import 'prismjs/components/prism-markdown';
	import 'prismjs/components/prism-sql';
	import 'prismjs/components/prism-yaml';

	const LANGUAGE_MAP: Record<string, string> = {
		js: 'javascript',
		javascript: 'javascript',
		jsx: 'jsx',
		ts: 'typescript',
		typescript: 'typescript',
		tsx: 'tsx',
		py: 'python',
		python: 'python',
		sh: 'bash',
		bash: 'bash',
		shell: 'bash',
		zsh: 'bash',
		json: 'json',
		css: 'css',
		html: 'markup',
		xml: 'markup',
		svg: 'markup',
		sandbox: 'markup',
		preview: 'markup',
		ui: 'markup',
		markup: 'markup',
		sql: 'sql',
		md: 'markdown',
		markdown: 'markdown',
		yml: 'yaml',
		yaml: 'yaml'
	};

	export interface CanvasPayload {
		code: string;
		language: string;
		title?: string;
	}

	interface Props {
		language?: string;
		code: string;
		onOpenCanvas?: (data: CanvasPayload) => void;
		onSendPrompt?: (prompt: string) => void;
	}

	let { language = 'text', code, onOpenCanvas, onSendPrompt }: Props = $props();

	const normalizedLang = $derived((language || 'text').toLowerCase());
	const canVisualPreview = $derived(isVisualPreviewable(normalizedLang, code));
	const canRunJs = $derived(!canVisualPreview && isJsConsoleRunnable(normalizedLang, code));

	let activeTab = $state<'code' | 'preview' | 'experiment'>(
		['sandbox', 'preview', 'ui'].includes((language || 'text').toLowerCase()) ? 'preview' : 'code'
	);
	let editableCode = $state(code);
	let iframeKey = $state(0);
	let copyState = $state<'idle' | 'copied' | 'error'>('idle');
	let jsLogs = $state<{ level: string; text: string }[] | null>(null);
	let isRunningJs = $state(false);
	let isModalCanvasOpen = $state(false);
	let viewportMode = $state<'desktop' | 'mobile'>('desktop');

	$effect(() => {
		editableCode = code;
	});

	const prismLang = $derived(
		LANGUAGE_MAP[normalizedLang] || (Prism.languages[normalizedLang] ? normalizedLang : null)
	);

	const highlightedHtml = $derived.by(() => {
		if (prismLang && Prism.languages[prismLang]) {
			try {
				return Prism.highlight(editableCode, Prism.languages[prismLang], prismLang);
			} catch {
				return null;
			}
		}
		return null;
	});

	const srcDoc = $derived(
		canVisualPreview ? buildSandboxSrcDoc(editableCode, normalizedLang) : ''
	);

	const hasModified = $derived(editableCode !== code);

	function copyToClipboard(text: string): Promise<void> {
		if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
		return new Promise((resolve, reject) => {
			const el = document.createElement('textarea');
			el.value = text;
			el.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0';
			document.body.appendChild(el);
			el.focus();
			el.select();
			if (document.execCommand('copy')) resolve();
			else reject(new Error('Copy failed'));
			document.body.removeChild(el);
		});
	}

	function handleCopy() {
		if (copyState !== 'idle') return;
		copyToClipboard(editableCode)
			.then(() => {
				copyState = 'copied';
				setTimeout(() => (copyState = 'idle'), 2000);
			})
			.catch(() => {
				copyState = 'error';
				setTimeout(() => (copyState = 'idle'), 2000);
			});
	}

	function handleResetCode() {
		editableCode = code;
		iframeKey += 1;
		jsLogs = null;
	}

	function handleRunJsConsole() {
		isRunningJs = true;
		jsLogs = [];

		const logs: { level: string; text: string }[] = [];
		const formatVal = (v: unknown) => {
			if (typeof v === 'object' && v !== null) {
				try {
					return JSON.stringify(v, null, 2);
				} catch {
					return String(v);
				}
			}
			return String(v);
		};

		try {
			const customConsole = {
				log: (...args: unknown[]) => logs.push({ level: 'log', text: args.map(formatVal).join(' ') }),
				warn: (...args: unknown[]) => logs.push({ level: 'warn', text: args.map(formatVal).join(' ') }),
				error: (...args: unknown[]) => logs.push({ level: 'error', text: args.map(formatVal).join(' ') }),
				info: (...args: unknown[]) => logs.push({ level: 'log', text: args.map(formatVal).join(' ') })
			};

			const fn = new Function('console', `"use strict";\n${editableCode}`);
			const returnVal = fn(customConsole);
			if (returnVal !== undefined) {
				logs.push({ level: 'return', text: `→ ${formatVal(returnVal)}` });
			}
			if (logs.length === 0) {
				logs.push({ level: 'info', text: '✓ Executed successfully (no console output).' });
			}
		} catch (err: any) {
			logs.push({ level: 'error', text: `${err?.name || 'Error'}: ${err?.message || err}` });
		} finally {
			jsLogs = logs;
			isRunningJs = false;
		}
	}

	function handleExpandCanvas() {
		if (onOpenCanvas) {
			onOpenCanvas({
				code: editableCode,
				language: normalizedLang,
				title: 'Live preview'
			});
		} else {
			isModalCanvasOpen = true;
		}
	}
</script>

<div
	class="relative my-4 rounded-xl overflow-hidden border border-(--border-light) bg-[#0d1117] text-[#e6edf3] shadow-sm max-w-full code-theme-dark"
>
	<!-- Top Toolbar -->
	<div
		class="flex flex-wrap items-center justify-between gap-2 bg-[#161b22] px-3 py-2 text-xs text-[#8b949e] border-b border-[#30363d]"
	>
		<div class="flex items-center gap-2">
			<span
				class="font-mono font-medium text-[11px] text-[#c9d1d9] px-1.5 py-0.5 rounded bg-[#21262d] border border-[#30363d]"
			>
				{normalizedLang === 'sandbox' ? 'ui' : normalizedLang}
			</span>

			{#if canVisualPreview}
				<div class="flex items-center rounded-lg bg-[#0d1117] p-0.5 border border-[#30363d]">
					<button
						type="button"
						onclick={() => (activeTab = 'code')}
						class={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
							activeTab === 'code'
								? 'bg-[#21262d] text-[#f0f6fc]'
								: 'text-[#8b949e] hover:text-[#c9d1d9]'
						}`}
					>
						<Icon name="FiCode" size={12} />
						<span>Code</span>
					</button>
					<button
						type="button"
						onclick={() => (activeTab = 'preview')}
						class={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
							activeTab === 'preview'
								? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
								: 'text-[#8b949e] hover:text-[#c9d1d9]'
						}`}
					>
						<Icon name="FiPlay" size={11} />
						<span>Preview</span>
					</button>
					<button
						type="button"
						onclick={() => (activeTab = 'experiment')}
						class={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
							activeTab === 'experiment'
								? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
								: 'text-[#8b949e] hover:text-[#c9d1d9]'
						}`}
					>
						<Icon name="FiEdit3" size={11} />
						<span>Edit</span>
					</button>
				</div>
			{/if}

			{#if canRunJs}
				<div class="flex items-center gap-1">
					<button
						type="button"
						onclick={handleRunJsConsole}
						disabled={isRunningJs}
						class="flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-[11px] font-medium transition-colors cursor-pointer"
					>
						<Icon name="FiPlay" size={11} />
						<span>Run</span>
					</button>
					<button
						type="button"
						onclick={() => (activeTab = activeTab === 'experiment' ? 'code' : 'experiment')}
						class={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
							activeTab === 'experiment'
								? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
								: 'hover:bg-[#30363d] text-[#8b949e] hover:text-[#f0f6fc]'
						}`}
					>
						<Icon name="FiEdit3" size={11} />
						<span>{activeTab === 'experiment' ? 'Code' : 'Edit'}</span>
					</button>
				</div>
			{/if}
		</div>

		<div class="flex items-center gap-1">
			{#if hasModified}
				<button
					type="button"
					onclick={handleResetCode}
					title="Reset to original AI code"
					class="flex items-center gap-1 px-2 py-1 rounded hover:bg-[#30363d] text-amber-400 transition-colors cursor-pointer text-[11px]"
				>
					<Icon name="FiRotateCcw" size={12} />
					<span class="hidden sm:inline">Reset</span>
				</button>
			{/if}

			{#if canVisualPreview}
				<button
					type="button"
					onclick={handleExpandCanvas}
					title="Open in interactive Canvas workspace"
					class="flex items-center gap-1 px-2 py-1 rounded hover:bg-[#30363d] hover:text-[#f0f6fc] transition-colors cursor-pointer text-[11px] font-medium text-emerald-400"
				>
					<Icon name="FiMaximize2" size={12} />
					<span class="hidden sm:inline">Canvas</span>
				</button>
			{/if}

			<button
				type="button"
				onclick={handleCopy}
				class="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-[#30363d] hover:text-[#f0f6fc] transition-colors cursor-pointer select-none text-xs font-medium"
				aria-label="Copy code to clipboard"
			>
				{#if copyState === 'copied'}
					<Icon name="FiCheck" class="w-3.5 h-3.5 text-emerald-400" />
					<span class="text-emerald-400">Copied</span>
				{:else}
					<Icon name="FiCopy" class="w-3.5 h-3.5" />
					<span class="hidden sm:inline">Copy</span>
				{/if}
			</button>
		</div>
	</div>

	<!-- Body -->
	{#if activeTab === 'code'}
		<div class="overflow-x-auto max-h-[420px]">
			<pre class="m-0 p-4 text-[13.5px] leading-relaxed font-mono overflow-x-auto bg-transparent">{#if highlightedHtml}<code class={`language-${normalizedLang}`}>{@html highlightedHtml}</code>{:else}<code class={`language-${normalizedLang}`}>{editableCode}</code>{/if}</pre>
		</div>
	{:else if activeTab === 'preview' && canVisualPreview}
		<div class="relative bg-[#0d1117]">
			<div
				class="flex items-center justify-between px-3 py-1.5 bg-[#161b22]/60 border-b border-[#30363d] text-[11px] text-[#8b949e]"
			>
				<span class="flex items-center gap-1.5">
					<span class="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
					Live preview
				</span>
				<button
					type="button"
					onclick={() => (iframeKey += 1)}
					class="flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
					title="Reload sandbox"
				>
					<Icon name="FiRefreshCw" size={11} />
					<span>Reload</span>
				</button>
			</div>
			{#key iframeKey}
				<iframe
					title="SakuPilot Live Sandbox"
					srcdoc={srcDoc}
					sandbox="allow-scripts"
					class="w-full h-[320px] sm:h-[360px] border-0 bg-[#0d1117]"
				></iframe>
			{/key}
		</div>
	{:else if activeTab === 'experiment'}
		<div class="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#30363d]">
			<div class="flex flex-col">
				<div
					class="flex items-center justify-between px-3 py-1.5 bg-[#161b22]/70 border-b border-[#30363d] text-[11px] text-[#8b949e]"
				>
					<span>Edit code</span>
					{#if canRunJs}
						<button
							type="button"
							onclick={handleRunJsConsole}
							class="text-emerald-400 hover:underline font-medium cursor-pointer"
						>
							Run
						</button>
					{/if}
				</div>
				<textarea
					bind:value={editableCode}
					spellcheck={false}
					class="w-full h-[280px] sm:h-[320px] p-3.5 bg-[#0d1117] text-[#e6edf3] font-mono text-[13px] leading-relaxed resize-y outline-none"
				></textarea>
			</div>
			{#if canVisualPreview}
				<div class="flex flex-col bg-[#0d1117]">
					<div
						class="flex items-center justify-between px-3 py-1.5 bg-[#161b22]/70 border-b border-[#30363d] text-[11px] text-[#8b949e]"
					>
						<span class="text-emerald-400 font-medium">Output</span>
						<button
							type="button"
							onclick={() => (iframeKey += 1)}
							class="hover:text-white cursor-pointer"
							aria-label="Reload output"
						>
							<Icon name="FiRefreshCw" size={11} />
						</button>
					</div>
					{#key iframeKey}
						<iframe
							title="SakuPilot Live Experiment"
							srcdoc={srcDoc}
							sandbox="allow-scripts"
							class="w-full h-[280px] sm:h-[320px] border-0 bg-[#0d1117]"
						></iframe>
					{/key}
				</div>
			{/if}
		</div>
	{/if}

	<!-- JS Console Output Drawer -->
	{#if jsLogs}
		<div transition:slide={{ duration: 180 }} class="border-t border-[#30363d] bg-[#090d11]">
			<div class="flex items-center justify-between px-3.5 py-1.5 bg-[#161b22] text-[11px] text-[#8b949e]">
				<div class="flex items-center gap-1.5 font-mono">
					<Icon name="FiTerminal" class="text-emerald-400" size={12} />
					<span>Console</span>
				</div>
				<button
					type="button"
					onclick={() => (jsLogs = null)}
					class="hover:text-white transition-colors cursor-pointer"
					aria-label="Close console"
				>
					<Icon name="FiX" size={13} />
				</button>
			</div>
			<div class="p-3 font-mono text-xs space-y-1 max-h-44 overflow-y-auto">
				{#each jsLogs as entry, i (i)}
					<div
						class={`whitespace-pre-wrap break-all ${
							entry.level === 'error'
								? 'text-red-400'
								: entry.level === 'warn'
									? 'text-amber-400'
									: entry.level === 'return'
										? 'text-emerald-400 font-semibold'
										: 'text-[#e6edf3]'
						}`}
					>
						{entry.text}
					</div>
				{/each}
			</div>
		</div>
	{/if}
</div>

{#if isModalCanvasOpen}
	<div
		use:portal
		class="fixed inset-0 z-70 flex items-center justify-center bg-black/80 p-2 sm:p-6 backdrop-blur-xs"
		onclick={() => (isModalCanvasOpen = false)}
	>
		<div
			onclick={(e) => e.stopPropagation()}
			class="flex flex-col w-full max-w-6xl h-[90vh] rounded-2xl overflow-hidden border border-[#30363d] bg-[#0d1117] text-[#e6edf3] shadow-2xl"
			role="dialog"
			aria-modal="true"
			aria-label="Canvas"
		>
			<div
				class="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#161b22] border-b border-[#30363d]"
			>
				<div class="flex items-center gap-2.5">
					<span class="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
						<Icon name="HiOutlineSparkles" size={16} />
					</span>
					<div>
						<h3 class="text-sm font-medium text-white leading-tight">Canvas</h3>
					</div>
				</div>

				<div class="flex items-center gap-2">
					<div class="hidden sm:flex items-center rounded-lg bg-[#0d1117] p-0.5 border border-[#30363d] text-xs">
						<button
							type="button"
							onclick={() => (viewportMode = 'desktop')}
							class={`flex items-center gap-1 px-2.5 py-1 rounded-md cursor-pointer ${
								viewportMode === 'desktop' ? 'bg-[#21262d] text-white' : 'text-[#8b949e]'
							}`}
						>
							<Icon name="FiMonitor" size={12} />
							<span>Desktop</span>
						</button>
						<button
							type="button"
							onclick={() => (viewportMode = 'mobile')}
							class={`flex items-center gap-1 px-2.5 py-1 rounded-md cursor-pointer ${
								viewportMode === 'mobile' ? 'bg-[#21262d] text-white' : 'text-[#8b949e]'
							}`}
						>
							<Icon name="FiSmartphone" size={12} />
							<span>Mobile</span>
						</button>
					</div>

					{#if onSendPrompt}
						<button
							type="button"
							onclick={() => {
								isModalCanvasOpen = false;
								onSendPrompt('Enhance this interactive prototype with more features and animations');
							}}
							class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 text-xs font-medium cursor-pointer"
						>
							<Icon name="HiOutlineSparkles" size={13} />
							<span>Improve</span>
						</button>
					{/if}

					<button
						type="button"
						onclick={() => (isModalCanvasOpen = false)}
						class="rounded-lg p-1.5 text-[#8b949e] hover:bg-[#30363d] hover:text-white transition-colors cursor-pointer"
						aria-label="Close Canvas"
					>
						<Icon name="FiX" size={18} />
					</button>
				</div>
			</div>

			<div
				class="flex-1 grid grid-cols-1 md:grid-cols-12 min-h-0 divide-y md:divide-y-0 md:divide-x divide-[#30363d]"
			>
				<div class="md:col-span-5 flex flex-col min-h-0">
					<div
						class="flex items-center justify-between px-3.5 py-2 bg-[#161b22]/60 border-b border-[#30363d] text-xs text-[#8b949e]"
					>
						<span>Code</span>
						{#if hasModified}
							<button
								type="button"
								onclick={handleResetCode}
								class="text-amber-400 hover:underline text-[11px] cursor-pointer"
							>
								Reset
							</button>
						{/if}
					</div>
					<textarea
						bind:value={editableCode}
						spellcheck={false}
						class="flex-1 w-full p-4 bg-[#0d1117] text-[#e6edf3] font-mono text-[13px] leading-relaxed resize-none outline-none"
					></textarea>
				</div>
				<div class="md:col-span-7 flex flex-col items-center justify-center bg-[#090d11] p-3 min-h-0 overflow-auto">
					<div
						class={`h-full transition-all duration-300 rounded-xl overflow-hidden border border-[#30363d] bg-[#0d1117] shadow-xl ${
							viewportMode === 'mobile' ? 'w-[375px] max-w-full' : 'w-full'
						}`}
					>
						{#key iframeKey}
							<iframe
								title="SakuPilot Fullscreen Canvas"
								srcdoc={srcDoc}
								sandbox="allow-scripts"
								class="w-full h-full border-0"
							></iframe>
						{/key}
					</div>
				</div>
			</div>
		</div>
	</div>
{/if}
