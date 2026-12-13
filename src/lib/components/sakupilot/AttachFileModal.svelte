<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import { portal } from '$lib/actions/portal';
	import Icon from '$lib/components/ui/Icon.svelte';

	interface Props {
		isOpen: boolean;
		onClose: () => void;
		stagedFiles: File[];
		onStagedFilesChange: (files: File[]) => void;
		isUploading: boolean;
		confirmUpload: () => void;
		onFileUpload: (files: FileList | null) => void;
	}

	let {
		isOpen,
		onClose,
		stagedFiles,
		onStagedFilesChange,
		isUploading,
		confirmUpload,
		onFileUpload
	}: Props = $props();

	let fileInputEl: HTMLInputElement | null = $state(null);

	function handleClose() {
		onClose();
		onStagedFilesChange([]);
	}
</script>

{#if isOpen}
	<div
		use:portal
		transition:fade={{ duration: 150 }}
		class="fixed inset-0 z-70 flex items-center justify-center bg-black/70 backdrop-blur-[2px]"
	>
		<div
			transition:scale={{ duration: 180, start: 0.9 }}
			class="w-[90%] max-w-md bg-(--pixel) border border-(--border-light) rounded-xl shadow-2xl overflow-hidden"
		>
			<div class="p-4 border-b border-(--border-light) flex justify-between items-center">
				<h3 class="text-md font-semibold text-(--text-light)">Attach a File</h3>
				<button
					type="button"
					onclick={handleClose}
					class="cursor-pointer text-gray-400 hover:text-white"
					aria-label="Close"
				>
					<Icon name="IoClose" size={20} />
				</button>
			</div>

			<div class="p-6">
				<div
					class="min-h-[120px] mb-6 flex flex-col items-center justify-center border-2 border-dashed border-[#30363d] rounded-lg bg-(--pixel2) hover:border-[#444c56] transition-colors relative"
				>
					{#if isUploading}
						<div class="flex flex-col items-center gap-3">
							<div
								class="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"
							></div>
							<p class="text-xs text-gray-400">Uploading {stagedFiles.length} file(s)…</p>
						</div>
					{:else if stagedFiles.length > 0}
						<div class="w-full p-2 space-y-2">
							{#each stagedFiles as file, idx (`${file.name}-${idx}`)}
								<div
									class="flex items-center justify-between bg-(--pixel) border border-(--border-light) rounded-md px-3 py-2"
								>
									<div class="flex items-center gap-2">
										<Icon name="IoDocumentOutline" class="text-gray-400" />
										<span class="text-sm text-(--text-light) truncate max-w-[200px]">
											{file.name}
										</span>
									</div>
									<button
										type="button"
										onclick={() => onStagedFilesChange(stagedFiles.filter((_, i) => i !== idx))}
										class="text-gray-500 hover:text-red-400 cursor-pointer"
										aria-label="Remove file"
									>
										<Icon name="IoClose" size={16} />
									</button>
								</div>
							{/each}
							<button
								type="button"
								onclick={() => fileInputEl?.click()}
								class="w-full text-xs text-blue-500 hover:underline py-1 cursor-pointer"
							>
								+ Add more files
							</button>
						</div>
					{:else}
						<button
							type="button"
							class="text-center p-4 cursor-pointer w-full"
							onclick={() => fileInputEl?.click()}
						>
							<Icon name="IoAttachOutline" size={30} class="mx-auto text-gray-500 mb-2" />
							<p class="text-sm text-gray-400">Click to select text or code files</p>
						</button>
					{/if}
					<input
						type="file"
						bind:this={fileInputEl}
						class="hidden"
						multiple
						onchange={(e) => onFileUpload(e.currentTarget.files)}
					/>
				</div>

				<div class="flex justify-end gap-3">
					<button
						type="button"
						disabled={isUploading}
						onclick={handleClose}
						class="px-4 py-2 text-sm text-gray-400 hover:text-(--text-light) transition-colors disabled:opacity-50 cursor-pointer"
					>
						Cancel
					</button>
					<button
						type="button"
						disabled={stagedFiles.length === 0 || isUploading}
						onclick={confirmUpload}
						class={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
							stagedFiles.length > 0
								? 'bg-[#238636] hover:bg-[#2ea043] text-(--text-light) cursor-pointer'
								: 'bg-(--pixel-hover) text-gray-500 cursor-not-allowed'
						}`}
					>
						{isUploading ? 'Uploading…' : 'Upload'}
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}
