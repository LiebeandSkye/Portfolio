<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import CodeSnippet from '$lib/components/quiz/CodeSnippet.svelte';
	import FormattedText from '$lib/components/quiz/FormattedText.svelte';
	import TopicIcon from '$lib/components/quiz/TopicIcon.svelte';

	const OPTION_LABELS = ['A', 'B', 'C', 'D'];

	export interface QuizQuestion {
		id?: string | number;
		category: string;
		categoryName: string;
		question: string;
		codeSnippet?: string;
		language?: string;
		options: string[];
		correctIndex: number;
		explanation: string;
	}

	interface Props {
		question: QuizQuestion;
		currentIndex: number;
		totalQuestions: number;
		selectedAnswer: number | null;
		onSelectAnswer: (optionIndex: number) => void;
		onNextQuestion: () => void;
		onQuitQuiz: () => void;
	}

	let {
		question,
		currentIndex,
		totalQuestions,
		selectedAnswer,
		onSelectAnswer,
		onNextQuestion,
		onQuitQuiz
	}: Props = $props();

	const isAnswered = $derived(selectedAnswer !== null);
	const isCorrect = $derived(isAnswered && selectedAnswer === question.correctIndex);
	const isLastQuestion = $derived(currentIndex === totalQuestions - 1);
	const progressPercent = $derived(
		Math.round(((currentIndex + (isAnswered ? 1 : 0)) / totalQuestions) * 100)
	);
</script>

<div class="border border-(--border-light) w-full py-6 px-4 sm:px-6 flex flex-col">
	<div
		class="w-full flex items-center justify-between text-xs text-(--text-gray) mb-4 pb-3 border-b border-(--border-light)/50 flex-wrap gap-2"
	>
		<div class="flex items-center gap-2 sm:gap-2.5 flex-wrap">
			<span class="font-semibold text-(--text-light) whitespace-nowrap">
				Question {currentIndex + 1} of {totalQuestions}
			</span>
			<span class="text-(--text-gray) hidden sm:inline">•</span>
			<div
				class="flex items-center gap-1.5 px-2 py-0.5 sm:py-1 rounded-md text-[11px] font-medium bg-(--pixel) text-(--text-light) border border-(--border-light) whitespace-nowrap shrink-0"
			>
				<TopicIcon
					categoryId={question.category}
					size={13}
					class="w-4 h-4 rounded-sm border-0 bg-transparent shrink-0"
				/>
				<span class="truncate max-w-[130px] sm:max-w-none">{question.categoryName}</span>
			</div>
		</div>

		<button
			onclick={onQuitQuiz}
			class="flex items-center gap-1 text-(--text-gray) hover:text-red-400 transition-colors text-xs cursor-pointer whitespace-nowrap shrink-0 ml-auto sm:ml-0"
		>
			<Icon name="FaRotateLeft" size={11} class="shrink-0" /> Quit Quiz
		</button>
	</div>

	<div class="w-full bg-(--pixel) h-1.5 rounded-full overflow-hidden mb-6">
		<div
			class="bg-(--sucess) h-full transition-all duration-300 ease-out"
			style:width={`${progressPercent}%`}
		></div>
	</div>

	<div class="mb-5">
		<h2 class="text-base sm:text-lg font-semibold text-(--text-light) leading-relaxed">
			<FormattedText text={question.question} />
		</h2>

		{#if question.codeSnippet}
			<CodeSnippet code={question.codeSnippet} language={question.language || question.category} />
		{/if}
	</div>

	<div class="flex flex-col gap-2.5 mb-6">
		{#each question.options as optionText, optIndex}
			{@const isSelected = selectedAnswer === optIndex}
			{@const isOptionCorrect = optIndex === question.correctIndex}
			{@const optionStyle = isAnswered
				? isOptionCorrect
					? 'border-green-500 bg-green-500/10 text-green-400 font-medium shadow-[0_0_0_1px_rgba(34,197,94,0.3)]'
					: isSelected && !isOptionCorrect
						? 'border-red-500 bg-red-500/10 text-red-400 shadow-[0_0_0_1px_rgba(239,68,68,0.3)]'
						: 'border-(--border-light)/40 opacity-50 bg-transparent'
				: 'border-(--border-light) bg-transparent hover:border-(--text-gray) hover:bg-(--pixel)'}
			{@const badgeStyle = isAnswered
				? isOptionCorrect
					? 'bg-green-500 text-white border-green-500'
					: isSelected && !isOptionCorrect
						? 'bg-red-500 text-white border-red-500'
						: 'bg-(--pixel) text-(--text-gray) border-(--border-light)/40'
				: 'bg-(--pixel) text-(--text-gray) border-(--border-light)'}

			<button
				type="button"
				disabled={isAnswered}
				onclick={() => onSelectAnswer(optIndex)}
				class={`w-full text-left p-2.5 sm:p-3.5 rounded-lg border text-xs sm:text-sm transition-all duration-150 flex items-start gap-2.5 sm:gap-3 cursor-pointer disabled:cursor-default ${optionStyle}`}
			>
				<div
					class={`w-6 h-6 rounded flex items-center justify-center shrink-0 text-xs font-bold border transition-colors ${badgeStyle}`}
				>
					{#if isAnswered && isOptionCorrect}
						<Icon name="FaCheck" size={12} />
					{:else if isAnswered && isSelected && !isOptionCorrect}
						<Icon name="FaXmark" size={12} />
					{:else}
						{OPTION_LABELS[optIndex]}
					{/if}
				</div>

				<span class="flex-1 pt-0.5 leading-relaxed text-(--text-light) min-w-0 break-words">
					<FormattedText text={optionText} />
				</span>
			</button>
		{/each}
	</div>

	{#if isAnswered}
		<div
			class={`p-3.5 sm:p-4 rounded-lg border mb-6 transition-all duration-200 ${
				isCorrect ? 'bg-green-500/5 border-green-500/30' : 'bg-orange-500/5 border-orange-500/30'
			}`}
		>
			<div class="flex items-center justify-between gap-2 mb-2 flex-wrap">
				<div class="flex items-center gap-1.5 whitespace-nowrap">
					<Icon
						name="FaLightbulb"
						class={isCorrect ? 'text-green-400' : 'text-orange-400'}
						size={15}
					/>
					<h3 class="font-bold text-sm text-(--text-light)">Explanation</h3>
				</div>
				<span
					class={`text-[11px] sm:text-xs font-semibold px-2 sm:px-2.5 py-0.5 rounded-full flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
						isCorrect
							? 'bg-green-500/20 text-green-400 border border-green-500/30'
							: 'bg-red-500/20 text-red-400 border border-red-500/30'
					}`}
				>
					{#if isCorrect}
						<Icon name="FaCheckCircle" size={12} /> Correct
					{:else}
						<Icon name="FaTimesCircle" size={12} /> Incorrect (Option {OPTION_LABELS[question.correctIndex]})
					{/if}
				</span>
			</div>

			<p class="text-xs sm:text-sm text-(--text-light) leading-relaxed">
				<FormattedText text={question.explanation} />
			</p>
		</div>

		<div class="flex justify-end pt-3 border-t border-(--border-light)">
			<button
				onclick={onNextQuestion}
				class="bg-(--sucess) hover:bg-(--sucess-hover) text-white font-semibold py-2 px-4 sm:px-6 rounded-md transition-all cursor-pointer flex items-center justify-center gap-2 text-xs sm:text-sm shadow-sm whitespace-nowrap"
			>
				<span>{isLastQuestion ? 'Finish Quiz & View Score' : 'Next Question'}</span>
				<Icon name="FaArrowRight" size={12} class="shrink-0" />
			</button>
		</div>
	{/if}
</div>
