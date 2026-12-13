<script lang="ts">
	import WidgetCard from './WidgetCard.svelte';
	import WidgetTitle from './WidgetTitle.svelte';
	import InlineText from './InlineText.svelte';

	interface CompareRow {
		label: string;
		cells: string[];
	}

	interface Props {
		title?: string;
		columns?: string[];
		rows?: CompareRow[];
	}

	let { title = '', columns = [], rows = [] }: Props = $props();
</script>

{#if columns.length > 0 && rows.length > 0}
	<WidgetCard class="overflow-hidden p-0!">
		{#if title}
			<div class="px-4 pt-4">
				<WidgetTitle icon="layers">{title}</WidgetTitle>
			</div>
		{/if}
		<div class="overflow-x-auto">
			<table class="w-full min-w-[320px] border-collapse text-left text-sm">
				<thead>
					<tr>
						<th class="w-[26%] px-4 py-2.5"></th>
						{#each columns as col (col)}
							<th class="px-4 py-2.5 font-semibold text-(--text-light)">{col}</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each rows as row (row.label)}
						<tr class="border-t border-(--border-light)">
							<th scope="row" class="px-4 py-2.5 align-top font-normal text-(--text-gray)">
								{row.label}
							</th>
							{#each row.cells as cell, i (`${row.label}-${i}`)}
								<td class="px-4 py-2.5 align-top text-(--text-light)">
									<InlineText text={cell} />
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</WidgetCard>
{/if}
