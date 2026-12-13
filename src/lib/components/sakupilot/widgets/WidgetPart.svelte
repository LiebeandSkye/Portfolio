<script lang="ts">
	import type { IntelligentPart } from '$lib/components/sakupilot/intelligentUiParser';
	import OptionSelectorWidget from './OptionSelectorWidget.svelte';
	import QuizWidget from './QuizWidget.svelte';
	import PickWidget from './PickWidget.svelte';
	import AskWidget from './AskWidget.svelte';
	import StepsWidget from './StepsWidget.svelte';
	import ChecklistWidget from './ChecklistWidget.svelte';
	import CalloutWidget from './CalloutWidget.svelte';
	import ProsConsWidget from './ProsConsWidget.svelte';
	import TabsWidget from './TabsWidget.svelte';
	import FaqWidget from './FaqWidget.svelte';
	import TimelineWidget from './TimelineWidget.svelte';
	import StatsWidget from './StatsWidget.svelte';
	import ProgressWidget from './ProgressWidget.svelte';
	import ChartWidget from './ChartWidget.svelte';
	import CompareWidget from './CompareWidget.svelte';
	import CardsWidget from './CardsWidget.svelte';
	import LinksWidget from './LinksWidget.svelte';
	import ProjectWidget from './ProjectWidget.svelte';

	interface Props {
		part: IntelligentPart;
		onNavigate?: (path: string) => void;
		onSendPrompt?: (prompt: string) => void;
	}

	let { part, onNavigate, onSendPrompt }: Props = $props();
</script>

{#if part.type === 'stats'}
	<StatsWidget items={part.items} />
{:else if part.type === 'quiz'}
	<QuizWidget
		question={part.question}
		options={part.options}
		answer={part.answer}
		explanation={part.explanation}
	/>
{:else if part.type === 'options'}
	<OptionSelectorWidget
		groups={part.groups}
		buttonLabel={part.buttonLabel}
		onSubmitSelection={onSendPrompt}
	/>
{:else if part.type === 'steps'}
	<StepsWidget title={part.title} steps={part.steps} />
{:else if part.type === 'checklist'}
	<ChecklistWidget title={part.title} items={part.items} />
{:else if part.type === 'callout'}
	<CalloutWidget variant={part.variant} title={part.title} text={part.text} />
{:else if part.type === 'compare'}
	<CompareWidget title={part.title} columns={part.columns} rows={part.rows} />
{:else if part.type === 'proscons'}
	<ProsConsWidget title={part.title} pros={part.pros} cons={part.cons} />
{:else if part.type === 'tabs'}
	<TabsWidget title={part.title} tabs={part.tabs} />
{:else if part.type === 'faq'}
	<FaqWidget title={part.title} items={part.items} />
{:else if part.type === 'timeline'}
	<TimelineWidget title={part.title} events={part.events} />
{:else if part.type === 'progress'}
	<ProgressWidget title={part.title} bars={part.bars} />
{:else if part.type === 'chart'}
	<ChartWidget
		chartType={part.chartType}
		title={part.title}
		unit={part.unit}
		points={part.points}
	/>
{:else if part.type === 'cards'}
	<CardsWidget title={part.title} cards={part.cards} {onSendPrompt} />
{:else if part.type === 'links'}
	<LinksWidget title={part.title} links={part.links} />
{:else if part.type === 'pick'}
	<PickWidget
		title={part.title}
		options={part.options}
		multi={part.multi}
		buttonLabel={part.buttonLabel}
		{onSendPrompt}
	/>
{:else if part.type === 'ask'}
	<AskWidget
		title={part.title}
		placeholder={part.placeholder}
		buttonLabel={part.buttonLabel}
		{onSendPrompt}
	/>
{:else if part.type === 'project'}
	<ProjectWidget ids={part.ids} {onNavigate} />
{/if}
