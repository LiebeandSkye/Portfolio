<script lang="ts">
	import type { HTMLTextareaAttributes } from 'svelte/elements';

	interface Props extends HTMLTextareaAttributes {
		minRows?: number;
		maxRows?: number;
		value?: string;
		textareaEl?: HTMLTextAreaElement | null;
	}

	let {
		minRows = 1,
		maxRows = 8,
		value = $bindable(''),
		textareaEl = $bindable(null),
		oninput,
		style,
		...rest
	}: Props = $props();

	function resize() {
		const node = textareaEl;
		if (!node) return;

		const computed = window.getComputedStyle(node);
		const lineHeight = parseFloat(computed.lineHeight) || 20;
		const borderY =
			parseFloat(computed.borderTopWidth) + parseFloat(computed.borderBottomWidth);
		const paddingY = parseFloat(computed.paddingTop) + parseFloat(computed.paddingBottom);
		const minHeight = lineHeight * minRows + paddingY + borderY;
		const maxHeight = lineHeight * maxRows + paddingY + borderY;

		node.style.height = 'auto';
		node.style.height = `${Math.min(Math.max(node.scrollHeight, minHeight), maxHeight)}px`;
		node.style.overflowY = node.scrollHeight > maxHeight ? 'auto' : 'hidden';
	}

	$effect(() => {
		// Re-run whenever value changes
		void value;
		resize();
	});

	function handleInput(
		event: Event & { currentTarget: EventTarget & HTMLTextAreaElement }
	) {
		oninput?.(event);
		requestAnimationFrame(resize);
	}
</script>

<textarea
	{...rest}
	bind:this={textareaEl}
	bind:value
	oninput={handleInput}
	rows={minRows}
	style={`resize: none; ${style ?? ''}`}
></textarea>
