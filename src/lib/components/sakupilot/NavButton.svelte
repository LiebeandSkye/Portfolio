<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';

	interface Props {
		path: string;
		label: string;
		onClick?: (path: string) => void;
	}

	let { path, label, onClick }: Props = $props();
</script>

<button
	type="button"
	onclick={() => onClick?.(path)}
	class="group my-1 inline-flex w-fit max-w-full items-center gap-2 rounded-full border border-(--border-light) bg-(--pixel2) py-2 pl-4 pr-3.5 text-sm font-medium text-(--text-light) transition-colors hover:bg-(--pixel) cursor-pointer"
>
	<span class="truncate">{label}</span>
	<Icon
		name="FiArrowUpRight"
		class="h-4 w-4 shrink-0 text-(--text-gray) transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
	/>
</button>
