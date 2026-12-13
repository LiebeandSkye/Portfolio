<script module lang="ts">
	export interface AttachmentItem {
		id: string;
		name: string;
		size: number;
		mimeType?: string;
		kind?: 'image' | 'file' | 'document';
		status?: 'uploading' | 'ready' | 'error';
		progress?: number;
		previewUrl?: string;
		url?: string;
		base64?: string;
		extractedText?: string;
	}

	export function formatFileSize(bytes = 0): string {
		if (!bytes) return '0 B';
		const units = ['B', 'KB', 'MB', 'GB'];
		const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
		const n = bytes / 1024 ** i;
		return `${n >= 10 || i === 0 ? Math.round(n) : n.toFixed(1)} ${units[i]}`;
	}

	const FILE_TYPES: Record<string, { label: string; color: string }> = {
		pdf: { label: 'PDF', color: 'bg-red-500' },
		doc: { label: 'DOC', color: 'bg-blue-600' },
		docx: { label: 'DOCX', color: 'bg-blue-600' },
		xls: { label: 'XLS', color: 'bg-emerald-600' },
		xlsx: { label: 'XLSX', color: 'bg-emerald-600' },
		csv: { label: 'CSV', color: 'bg-emerald-600' },
		ppt: { label: 'PPT', color: 'bg-orange-500' },
		pptx: { label: 'PPTX', color: 'bg-orange-500' },
		txt: { label: 'TXT', color: 'bg-neutral-500' },
		md: { label: 'MD', color: 'bg-neutral-600' },
		json: { label: 'JSON', color: 'bg-amber-500' },
		zip: { label: 'ZIP', color: 'bg-purple-500' }
	};

	export function getFileTypeInfo(name = '') {
		const ext = name.includes('.') ? name.split('.').pop()!.toLowerCase() : '';
		if (FILE_TYPES[ext]) return FILE_TYPES[ext];
		if (['js', 'jsx', 'ts', 'tsx', 'css', 'html', 'py', 'java', 'c', 'cpp', 'go', 'rs'].includes(ext)) {
			return { label: ext.toUpperCase(), color: 'bg-sky-600' };
		}
		return { label: (ext || 'FILE').slice(0, 4).toUpperCase(), color: 'bg-neutral-500' };
	}
</script>

<script lang="ts">
	interface Props {
		file: AttachmentItem;
		onRemove?: (id: string) => void;
		class?: string;
	}

	let { file, onRemove, class: className = '' }: Props = $props();

	const info = $derived(getFileTypeInfo(file.name));
	const isUploading = $derived(file.status === 'uploading');
	const isError = $derived(file.status === 'error');
	const progress = $derived(Math.round(file.progress || 0));

	let showLoader = $state(false);
	$effect(() => {
		if (!isUploading) {
			showLoader = false;
			return;
		}
		const id = setTimeout(() => (showLoader = true), 300);
		return () => clearTimeout(id);
	});
</script>

<div
	class={`group relative flex w-[220px] max-w-full items-center gap-2.5 overflow-hidden rounded-2xl border p-2 pr-3 border-neutral-200 bg-neutral-50 dark:border-neutral-700/80 dark:bg-neutral-800/70 ${
		isError ? 'border-red-500/40' : ''
	} ${className}`}
>
	<div
		class={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white ${
			isError ? 'bg-red-500' : info.color
		}`}
	>
		{#if showLoader}
			<svg viewBox="0 0 24 24" fill="none" class="animate-spin h-5 w-5">
				<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity="0.25" stroke-width="3" />
				<path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
			</svg>
		{:else}
			<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="h-5 w-5">
				<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
				<polyline points="14 2 14 8 20 8" />
			</svg>
		{/if}
	</div>

	<div class="min-w-0 flex-1">
		<p class="truncate text-xs font-medium text-neutral-900 dark:text-neutral-100" title={file.name}>
			{file.name}
		</p>
		<p class={`text-[11px] ${isError ? 'text-red-500' : 'text-neutral-500 dark:text-neutral-400'}`}>
			{isError
				? 'Upload failed'
				: showLoader
					? `Uploading… ${progress}%`
					: `${info.label} · ${formatFileSize(file.size)}`}
		</p>
	</div>

	{#if showLoader}
		<div class="absolute inset-x-0 bottom-0 h-0.5 bg-black/5 dark:bg-white/10">
			<div class="h-full bg-blue-500 transition-[width] duration-150" style:width={`${progress}%`}></div>
		</div>
	{/if}

	{#if onRemove}
		<button
			type="button"
			onmousedown={(e) => e.preventDefault()}
			onclick={(e) => {
				e.stopPropagation();
				onRemove(file.id);
			}}
			class="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity hover:bg-black/80 group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer max-md:opacity-100"
			aria-label={`Remove ${file.name}`}
		>
			<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3 w-3">
				<line x1="18" y1="6" x2="6" y2="18" />
				<line x1="6" y1="6" x2="18" y2="18" />
			</svg>
		</button>
	{/if}
</div>
