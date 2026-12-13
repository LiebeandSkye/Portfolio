<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import WidgetCard from './WidgetCard.svelte';
	import { primaryButtonClass } from './styles';

	interface OptionItem {
		label: string;
		description?: string;
		raw: string;
	}

	interface OptionGroup {
		title: string;
		options: OptionItem[];
	}

	interface Props {
		groups?: OptionGroup[];
		buttonLabel?: string;
		onSubmitSelection?: (text: string) => void;
	}

	let { groups = [], buttonLabel = 'Continue', onSubmitSelection }: Props = $props();

	let selectedByGroup = $state<Record<number, number>>(
		Object.fromEntries(groups.map((_, i) => [i, 0]))
	);
	let sent = $state(false);

	function handleSelect(groupIdx: number, optIdx: number) {
		selectedByGroup = { ...selectedByGroup, [groupIdx]: optIdx };
		sent = false;
	}

	function handleSubmit() {
		if (!onSubmitSelection) return;
		const chosen = groups
			.map((group, gIdx) => {
				const opt = group.options[selectedByGroup[gIdx] ?? 0] || group.options[0];
				if (!opt) return '';
				return groups.length > 1 ? `${group.title}: ${opt.raw}` : opt.raw;
			})
			.filter(Boolean);
		sent = true;
		onSubmitSelection(`${buttonLabel} — ${chosen.join(' | ')}`);
	}
</script>

{#if groups.length > 0}
	<WidgetCard>
		{#each groups as group, gIdx (`${group.title}-${gIdx}`)}
			<div class={gIdx > 0 ? 'mt-4 border-t border-(--border-light) pt-4' : ''}>
				<h4 class="mb-2 text-sm font-semibold text-(--text-light)">{group.title}</h4>
				<div role="radiogroup" aria-label={group.title} class="flex flex-col gap-0.5">
					{#each group.options as opt, oIdx (`${opt.label}-${oIdx}`)}
						{@const selected = (selectedByGroup[gIdx] ?? 0) === oIdx}
						<button
							type="button"
							role="radio"
							aria-checked={selected}
							onclick={() => handleSelect(gIdx, oIdx)}
							class="flex w-full items-start gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-(--pixel) cursor-pointer select-none"
						>
							<span
								aria-hidden="true"
								class={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all ${
									selected
										? 'border-(--text-light) bg-(--text-light)'
										: 'border-(--border-light) bg-transparent'
								}`}
							>
								{#if selected}
									<span class="h-2 w-2 rounded-full bg-(--light)"></span>
								{/if}
							</span>
							<span class="min-w-0">
								<span
									class={`block text-sm break-words ${
										selected ? 'font-medium text-(--text-light)' : 'text-(--text-light)/90'
									}`}
								>
									{opt.label}
								</span>
								{#if opt.description}
									<span class="block truncate text-xs text-(--text-gray)">{opt.description}</span>
								{/if}
							</span>
						</button>
					{/each}
				</div>
			</div>
		{/each}

		<button
			type="button"
			onclick={handleSubmit}
			disabled={!onSubmitSelection || sent}
			class={`${primaryButtonClass} mt-4 w-full`}
		>
			{#if sent}
				<Icon name="FiCheck" class="h-4 w-4" />
				<span>Sent</span>
			{:else}
				<span>{buttonLabel}</span>
				<Icon name="FiArrowRight" class="h-4 w-4" />
			{/if}
		</button>
	</WidgetCard>
{/if}
