<script lang="ts">
	import { fly } from 'svelte/transition';
	import Projects from '$lib/data/projects';
	import Icon from '$lib/components/ui/Icon.svelte';

	interface Props {
		ids?: number[];
		onNavigate?: (path: string) => void;
	}

	let { ids = [], onNavigate }: Props = $props();

	const projects = $derived(
		ids
			.map((id) => Projects.find((p) => p.id === id))
			.filter((p): p is (typeof Projects)[number] => Boolean(p))
	);
</script>

{#if projects.length > 0}
	<div class="my-3 flex w-full flex-col gap-2">
		{#each projects as project, i (project.id)}
			<button
				type="button"
				in:fly={{ y: 6, duration: 200, delay: i * 50 }}
				disabled={!onNavigate}
				onclick={() => onNavigate?.(`/portfolio/${project.id}`)}
				class="group flex w-full items-center gap-3 rounded-2xl border border-(--border-light) bg-(--pixel2) p-2.5 pr-3.5 text-left transition-colors hover:bg-(--pixel) disabled:cursor-default cursor-pointer"
			>
				{#if project.thumbnail}
					<img
						src={project.thumbnail}
						alt=""
						loading="lazy"
						class="h-14 w-20 shrink-0 rounded-xl bg-(--pixel) object-cover"
					/>
				{/if}
				<span class="min-w-0 flex-1">
					<span class="block truncate text-sm font-medium text-(--text-light)">{project.title}</span>
					{#if project.description}
						<span class="mt-0.5 line-clamp-1 text-xs text-(--text-gray)">{project.description}</span>
					{/if}
					{#if Array.isArray(project.tags) && project.tags.length > 0}
						<span class="mt-1.5 flex gap-1.5 overflow-hidden">
							{#each project.tags.slice(0, 3) as tag (tag)}
								<span class="shrink-0 rounded-full bg-(--pixel) px-2 py-0.5 text-[11px] text-(--text-gray)">
									{tag}
								</span>
							{/each}
						</span>
					{/if}
				</span>
				<Icon
					name="FiArrowUpRight"
					class="h-4 w-4 shrink-0 text-(--text-gray) transition-colors group-hover:text-(--text-light)"
				/>
			</button>
		{/each}
	</div>
{/if}
