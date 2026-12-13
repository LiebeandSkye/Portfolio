<script lang="ts">
	import MessageContent from '$lib/components/sakupilot/MessageContent.svelte';
	import NavButton from '$lib/components/sakupilot/NavButton.svelte';
	import VisualCard from '$lib/components/sakupilot/VisualCard.svelte';
	import SuggestionChips from '$lib/components/sakupilot/SuggestionChips.svelte';
	import WidgetPart from '$lib/components/sakupilot/widgets/WidgetPart.svelte';
	import { parseIntelligentMessage } from '$lib/components/sakupilot/intelligentUiParser';
	import type { CanvasPayload } from '$lib/components/sakupilot/CodePlayground.svelte';

	interface Props {
		content: string;
		onNavigate?: (path: string) => void;
		onSendPrompt?: (prompt: string) => void;
		onPopulateInput?: (prompt: string) => void;
		onOpenCanvas?: (data: CanvasPayload) => void;
		isTyping?: boolean;
		showSuggestions?: boolean;
	}

	let {
		content,
		onNavigate,
		onSendPrompt,
		onPopulateInput,
		onOpenCanvas,
		isTyping = false,
		showSuggestions = true
	}: Props = $props();

	const parsed = $derived(
		parseIntelligentMessage(content, {
			isTyping,
			allowAutoSuggestions: !isTyping && showSuggestions
		})
	);
</script>

<div class="flex flex-col gap-1.5 overflow-x-auto w-full min-w-0 max-w-full">
	{#each parsed.parts as part, i (`${part.type}-${i}`)}
		{#if part.type === 'text'}
			<MessageContent content={part.value} {onOpenCanvas} {onSendPrompt} />
		{:else if part.type === 'nav'}
			<NavButton path={part.path} label={part.label} onClick={onNavigate} />
		{:else if part.type === 'visual'}
			<VisualCard query={part.query} title={part.title} caption={part.caption} />
		{:else}
			<WidgetPart {part} {onNavigate} {onSendPrompt} />
		{/if}
	{/each}

	{#if !isTyping && showSuggestions && parsed.suggestions.length > 0 && onSendPrompt}
		<SuggestionChips
			suggestions={parsed.suggestions}
			onSelectSuggestion={onSendPrompt}
			{onPopulateInput}
		/>
	{/if}
</div>
