<script lang="ts">
	import CodePlayground, { type CanvasPayload } from '$lib/components/sakupilot/CodePlayground.svelte';
	import DynamicIcon from '$lib/components/sakupilot/widgets/DynamicIcon.svelte';
	import Self from './MarkdownNode.svelte';

	interface Props {
		node: any;
		onOpenCanvas?: (data: CanvasPayload) => void;
		onSendPrompt?: (prompt: string) => void;
	}

	let { node, onOpenCanvas, onSendPrompt }: Props = $props();
</script>

{#if node.type === 'root'}
	{#each node.children || [] as child}
		<Self node={child} {onOpenCanvas} {onSendPrompt} />
	{/each}
{:else if node.type === 'paragraph'}
	<p class="mb-3 last:mb-0 leading-7 text-(--text-light) text-[14.5px] break-words">
		{#each node.children || [] as child}
			<Self node={child} {onOpenCanvas} {onSendPrompt} />
		{/each}
	</p>
{:else if node.type === 'heading'}
	{#if node.depth === 1}
		<h1 class="text-xl sm:text-2xl font-bold text-(--text-light) mt-5 mb-2.5 first:mt-0 tracking-tight break-words">
			{#each node.children || [] as child}<Self node={child} {onOpenCanvas} {onSendPrompt} />{/each}
		</h1>
	{:else if node.depth === 2}
		<h2 class="text-lg sm:text-xl font-semibold text-(--text-light) mt-4 mb-2 first:mt-0 tracking-tight break-words">
			{#each node.children || [] as child}<Self node={child} {onOpenCanvas} {onSendPrompt} />{/each}
		</h2>
	{:else if node.depth === 3}
		<h3 class="text-base sm:text-lg font-semibold text-(--text-light) mt-3 mb-1.5 first:mt-0 break-words">
			{#each node.children || [] as child}<Self node={child} {onOpenCanvas} {onSendPrompt} />{/each}
		</h3>
	{:else}
		<h4 class="text-sm sm:text-base font-semibold text-(--text-light) mt-2.5 mb-1 first:mt-0 break-words">
			{#each node.children || [] as child}<Self node={child} {onOpenCanvas} {onSendPrompt} />{/each}
		</h4>
	{/if}
{:else if node.type === 'text'}
	{node.value}
{:else if node.type === 'break'}
	<br />
{:else if node.type === 'strong'}
	<strong class="font-semibold text-(--text-light)">
		{#each node.children || [] as child}<Self node={child} {onOpenCanvas} {onSendPrompt} />{/each}
	</strong>
{:else if node.type === 'emphasis'}
	<em class="italic text-(--text-light)">
		{#each node.children || [] as child}<Self node={child} {onOpenCanvas} {onSendPrompt} />{/each}
	</em>
{:else if node.type === 'delete'}
	<del class="line-through text-(--text-gray)">
		{#each node.children || [] as child}<Self node={child} {onOpenCanvas} {onSendPrompt} />{/each}
	</del>
{:else if node.type === 'link'}
	<a
		href={node.url}
		target="_blank"
		rel="noopener noreferrer"
		class="text-(--sucess) hover:underline font-medium transition-all break-all"
	>
		{#each node.children || [] as child}<Self node={child} {onOpenCanvas} {onSendPrompt} />{/each}
	</a>
{:else if node.type === 'inlineCode'}
	{@const trimmed = String(node.value || '').trim()}
	{#if trimmed.startsWith('$icon:')}
		<span
			class="inline-flex items-center justify-center align-middle mx-1 p-1 rounded-md bg-(--pixel2) border border-(--border-light) text-(--sucess)"
		>
			<DynamicIcon name={trimmed.slice(6)} class="w-3.5 h-3.5" />
		</span>
	{:else if trimmed && trimmed !== 'undefined' && trimmed !== 'null'}
		<code
			class="font-mono text-[13px] px-1.5 py-0.5 mx-0.5 rounded-md bg-(--pixel2) text-(--text-light) border border-(--border-light) font-normal break-all"
		>
			{node.value}
		</code>
	{/if}
{:else if node.type === 'code'}
	{@const trimmed = String(node.value || '').trim()}
	{#if trimmed && trimmed !== 'undefined' && trimmed !== 'null'}
		<CodePlayground
			language={node.lang || 'text'}
			code={String(node.value || '').replace(/\n$/, '')}
			{onOpenCanvas}
			{onSendPrompt}
		/>
	{/if}
{:else if node.type === 'list'}
	{#if node.ordered}
		<ol class="chat-ol space-y-2.5 my-3 text-(--text-light) text-[14.5px]">
			{#each node.children || [] as child}<Self node={child} {onOpenCanvas} {onSendPrompt} />{/each}
		</ol>
	{:else}
		<ul class="list-disc pl-5 space-y-1.5 my-3 text-(--text-light) text-[14.5px]">
			{#each node.children || [] as child}<Self node={child} {onOpenCanvas} {onSendPrompt} />{/each}
		</ul>
	{/if}
{:else if node.type === 'listItem'}
	<li class="leading-relaxed text-(--text-light) break-words mb-1.5 last:mb-0">
		<span class="min-w-0 flex-1">
			{#each node.children || [] as child}
				{#if child.type === 'paragraph'}
					{#each child.children || [] as pChild}<Self node={pChild} {onOpenCanvas} {onSendPrompt} />{/each}
				{:else}
					<Self node={child} {onOpenCanvas} {onSendPrompt} />
				{/if}
			{/each}
		</span>
	</li>
{:else if node.type === 'blockquote'}
	<blockquote
		class="my-3.5 border-l-[3px] border-(--sucess) bg-(--pixel2) px-4 py-2.5 rounded-r-lg text-sm text-(--text-gray) italic break-words"
	>
		{#each node.children || [] as child}<Self node={child} {onOpenCanvas} {onSendPrompt} />{/each}
	</blockquote>
{:else if node.type === 'thematicBreak'}
	<hr class="my-5 border-t border-(--border-light)" />
{:else if node.type === 'table'}
	<div class="my-4 overflow-x-auto rounded-lg border border-(--border-light) bg-(--pixel2) shadow-xs max-w-full">
		<table class="w-full border-collapse text-left text-sm">
			{#if (node.children || []).length > 0}
				{@const [headRow, ...bodyRows] = node.children}
				<thead class="bg-(--pixel) text-(--text-gray) text-sm font-medium border-b border-(--border-light)">
					<tr class="hover:bg-(--pixel-hover)/30 transition-colors last:border-0">
						{#each headRow.children || [] as cell}
							<th class="px-4 py-2.5 font-semibold text-(--text-light) border-b border-(--border-light) break-words">
								{#each cell.children || [] as c}<Self node={c} {onOpenCanvas} {onSendPrompt} />{/each}
							</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each bodyRows as row}
						<tr class="hover:bg-(--pixel-hover)/30 transition-colors last:border-0">
							{#each row.children || [] as cell}
								<td class="px-4 py-2 border-b border-(--border-light)/60 text-(--text-light) last:border-b-0 break-words">
									{#each cell.children || [] as c}<Self node={c} {onOpenCanvas} {onSendPrompt} />{/each}
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			{/if}
		</table>
	</div>
{:else if node.children}
	{#each node.children as child}<Self node={child} {onOpenCanvas} {onSendPrompt} />{/each}
{/if}
