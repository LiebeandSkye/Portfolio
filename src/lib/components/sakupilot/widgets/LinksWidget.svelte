<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import WidgetCard from './WidgetCard.svelte';
	import WidgetTitle from './WidgetTitle.svelte';
	import { iconBoxClass } from './styles';

	interface LinkItem {
		label: string;
		url: string;
		domain: string;
	}

	interface Props {
		title?: string;
		links?: LinkItem[];
	}

	let { title = '', links = [] }: Props = $props();
</script>

{#if links.length > 0}
	<WidgetCard class="px-2! pb-2! pt-4!">
		{#if title}
			<div class="px-2">
				<WidgetTitle icon="link">{title}</WidgetTitle>
			</div>
		{/if}
		<ul class="flex flex-col">
			{#each links as link (link.url)}
				<li>
					<a
						href={link.url}
						target="_blank"
						rel="noopener noreferrer"
						class="group flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-(--pixel)"
					>
						<span class={iconBoxClass}>
							<Icon name="FiGlobe" class="h-4 w-4" />
						</span>
						<span class="min-w-0 flex-1">
							<span class="block truncate text-sm font-medium text-(--text-light)">{link.label}</span>
							<span class="block truncate text-xs text-(--text-gray)">{link.domain}</span>
						</span>
						<Icon
							name="FiArrowUpRight"
							class="h-4 w-4 shrink-0 text-(--text-gray) transition-colors group-hover:text-(--text-light)"
						/>
					</a>
				</li>
			{/each}
		</ul>
	</WidgetCard>
{/if}
