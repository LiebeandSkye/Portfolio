<script lang="ts">
	import { unified } from 'unified';
	import remarkParse from 'remark-parse';
	import remarkGithubSafe from '$lib/utils/githubMarkdown';
	import MarkdownNode from '$lib/components/sakupilot/MarkdownNode.svelte';
	import type { CanvasPayload } from '$lib/components/sakupilot/CodePlayground.svelte';

	interface Props {
		content: string;
		onOpenCanvas?: (data: CanvasPayload) => void;
		onSendPrompt?: (prompt: string) => void;
	}

	let { content, onOpenCanvas, onSendPrompt }: Props = $props();

	const processor = unified().use(remarkParse).use(remarkGithubSafe);

	const processedContent = $derived.by(() => {
		if (typeof content !== 'string') return String(content ?? '');
		return content
			.replace(/â€¢/g, '\n•')
			.replace(/(^|\n)\s*(?:undefined|null)\s*(?=\n|$)/gi, '$1')
			.replace(/\[ICON:\s*([a-z0-9_-]+)\s*\]/gi, '`$icon:$1`')
			.replace(/(^|\n)->\s+/g, '$1- → ')
			.replace(/(^|\n)▸\s+/g, '$1- ▸ ')
			.replace(/(^|\n)➔\s+/g, '$1- ➔ ');
	});

	const tree = $derived(processor.parse(processedContent));
</script>

<div class="w-full min-w-0 max-w-full overflow-x-auto leading-relaxed">
	<MarkdownNode node={tree} {onOpenCanvas} {onSendPrompt} />
</div>
