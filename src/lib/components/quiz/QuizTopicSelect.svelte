<script lang="ts">
	import { QUIZ_CATEGORIES } from '$lib/data/quizData';
	import Icon from '$lib/components/ui/Icon.svelte';
	import TopicIcon from '$lib/components/quiz/TopicIcon.svelte';

	const QUESTION_COUNT_OPTIONS: (number | 'All')[] = [5, 10, 15, 20, 'All'];

	interface Props {
		selectedCategories: string[];
		onSelectedCategoriesChange: (categories: string[]) => void;
		questionCount: number | 'All';
		onQuestionCountChange: (count: number | 'All') => void;
		totalAvailableQuestions: number;
		onStartQuiz: () => void;
		onBack: () => void;
	}

	let {
		selectedCategories,
		onSelectedCategoriesChange,
		questionCount,
		onQuestionCountChange,
		totalAvailableQuestions,
		onStartQuiz,
		onBack
	}: Props = $props();

	let errorMsg = $state('');

	function toggleCategory(catId: string) {
		errorMsg = '';
		if (selectedCategories.includes(catId)) {
			onSelectedCategoriesChange(selectedCategories.filter((id) => id !== catId));
		} else {
			onSelectedCategoriesChange([...selectedCategories, catId]);
		}
	}

	function handleSelectAll() {
		errorMsg = '';
		onSelectedCategoriesChange(QUIZ_CATEGORIES.map((c) => c.id));
	}

	function handleDeselectAll() {
		onSelectedCategoriesChange([]);
		errorMsg = 'Please select at least one topic to start.';
	}

	function handleStart() {
		if (selectedCategories.length === 0) {
			errorMsg = 'Please select at least one topic to continue.';
			return;
		}
		onStartQuiz();
	}
</script>

<div class="border border-(--border-light) w-full py-6 px-4 sm:px-6 flex flex-col">
	<div
		class="w-full flex items-center justify-between text-xs text-(--text-gray) mb-6 pb-2 border-b border-(--border-light)/40 flex-wrap gap-2"
	>
		<button
			onclick={onBack}
			class="flex items-center gap-1.5 text-(--text-light) hover:text-(--sucess) transition-colors cursor-pointer whitespace-nowrap shrink-0"
		>
			<Icon name="FaArrowLeft" size={12} /> Back to Welcome
		</button>
		<span class="text-[11px] text-(--text-gray) whitespace-nowrap shrink-0">
			{selectedCategories.length} of {QUIZ_CATEGORIES.length} topics selected
		</span>
	</div>

	<div class="mb-6">
		<h2 class="text-xl sm:text-2xl font-bold text-(--text-light) mb-1">
			Select Your Quiz Topics
		</h2>
		<p class="text-xs sm:text-sm text-(--text-gray)">
			Choose the technologies you want to test. Master every core area from HTML to Cloud architecture.
		</p>
	</div>

	<div class="flex items-center justify-between mb-4 flex-wrap gap-2">
		<div class="flex items-center gap-2">
			<button
				type="button"
				onclick={handleSelectAll}
				class="flex items-center gap-1.5 text-xs py-1.5 px-3 rounded-md border border-(--border-light) bg-(--pixel) hover:bg-(--pixel-hover) text-(--text-light) transition-colors cursor-pointer whitespace-nowrap shrink-0"
			>
				<Icon name="LuCheckCheck" size={14} class="text-(--sucess)" /> Select All
			</button>
			<button
				type="button"
				onclick={handleDeselectAll}
				class="flex items-center gap-1.5 text-xs py-1.5 px-3 rounded-md border border-(--border-light) bg-(--pixel) hover:bg-(--pixel-hover) text-(--text-light) transition-colors cursor-pointer whitespace-nowrap shrink-0"
			>
				<Icon name="LuX" size={14} class="text-red-400" /> Deselect All
			</button>
		</div>

		<span class="text-xs text-(--text-gray) whitespace-nowrap">
			{totalAvailableQuestions} questions available in bank
		</span>
	</div>

	{#if errorMsg}
		<div class="mb-4 px-3 py-2 bg-red-500/10 border border-red-500/30 rounded-md text-red-400 text-xs">
			{errorMsg}
		</div>
	{/if}

	<div class="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
		{#each QUIZ_CATEGORIES as cat (cat.id)}
			{@const isChecked = selectedCategories.includes(cat.id)}
			<button
				type="button"
				onclick={() => toggleCategory(cat.id)}
				class={`text-left flex items-start gap-3 p-3 rounded-lg border transition-all duration-150 cursor-pointer select-none ${
					isChecked
						? 'border-(--sucess) bg-(--sucess)/5 shadow-[0_0_0_1px_rgba(9,105,218,0.1)]'
						: 'border-(--border-light) hover:border-(--text-gray) bg-transparent'
				}`}
			>
				<div
					class={`mt-1 w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-colors ${
						isChecked
							? 'bg-(--sucess) border-(--sucess) text-white'
							: 'border-(--border-light) bg-(--pixel)'
					}`}
				>
					{#if isChecked}
						<Icon name="FaCheck" size={10} />
					{/if}
				</div>

				<TopicIcon categoryId={cat.id} size={16} class="mt-0.5" />

				<div class="min-w-0 flex-1">
					<div class="flex items-center gap-2">
						<span class="font-semibold text-sm text-(--text-light) truncate">
							{cat.name}
						</span>
					</div>
					<p class="text-xs text-(--text-gray) mt-1 leading-relaxed">
						{cat.description}
					</p>
				</div>
			</button>
		{/each}
	</div>

	<div class="border-t border-(--border-light) pt-5 mb-6">
		<span class="block text-sm font-semibold text-(--text-light) mb-2">
			Number of Questions
		</span>
		<div class="flex flex-wrap gap-2">
			{#each QUESTION_COUNT_OPTIONS as count (count)}
				{@const isSelected = questionCount === count}
				<button
					type="button"
					onclick={() => onQuestionCountChange(count)}
					class={`py-1.5 px-3 sm:px-4 rounded-md text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
						isSelected
							? 'bg-(--sucess) border-(--sucess) text-white shadow-sm'
							: 'border-(--border-light) bg-(--pixel) text-(--text-light) hover:border-(--text-gray)'
					}`}
				>
					{count === 'All' ? 'All availables' : `${count} Questions`}
				</button>
			{/each}
		</div>
	</div>

	<div class="flex items-center justify-between pt-4 border-t border-(--border-light) flex-wrap gap-3">
		<button
			onclick={onBack}
			class="text-xs sm:text-sm text-(--text-gray) hover:text-(--text-light) py-2 px-3 rounded-md hover:bg-(--pixel) transition-colors cursor-pointer whitespace-nowrap"
		>
			Cancel
		</button>

		<button
			onclick={handleStart}
			disabled={selectedCategories.length === 0}
			class="bg-(--sucess) hover:bg-(--sucess-hover) text-white font-semibold py-2 px-4 sm:px-6 rounded-md transition-all cursor-pointer flex items-center justify-center gap-2 text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed shadow-sm whitespace-nowrap"
		>
			<Icon name="FaPlay" size={11} class="shrink-0" />
			<span>Start Quiz ({selectedCategories.length} Topics)</span>
		</button>
	</div>
</div>
