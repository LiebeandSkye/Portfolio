<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import CodeSnippet from '$lib/components/quiz/CodeSnippet.svelte';
	import FormattedText from '$lib/components/quiz/FormattedText.svelte';
	import TopicIcon from '$lib/components/quiz/TopicIcon.svelte';
	import type { QuizHistoryItem } from '$lib/components/quiz/QuizResult.svelte';

	const OPTION_LABELS = ['A', 'B', 'C', 'D'];

	interface Props {
		history: QuizHistoryItem[];
		onBackToScore: () => void;
		onRetakeQuiz: () => void;
		onChangeTopics: () => void;
	}

	let { history, onBackToScore, onRetakeQuiz, onChangeTopics }: Props = $props();

	let filter = $state<'all' | 'correct' | 'incorrect'>('all');

	const filteredHistory = $derived(
		history.filter((item) => {
			if (filter === 'correct') return item.isCorrect;
			if (filter === 'incorrect') return !item.isCorrect;
			return true;
		})
	);

	const correctCount = $derived(history.filter((h) => h.isCorrect).length);
	const incorrectCount = $derived(history.length - correctCount);
</script>

<div class="border border-(--border-light) w-full py-6 px-4 sm:px-6 flex flex-col">
	<div
		class="w-full flex items-center justify-between text-xs text-(--text-gray) mb-6 pb-2 border-b border-(--border-light)/40 flex-wrap gap-2"
	>
		<button
			onclick={onBackToScore}
			class="flex items-center gap-1.5 text-(--text-light) hover:text-(--sucess) transition-colors cursor-pointer whitespace-nowrap shrink-0"
		>
			<Icon name="FaArrowLeft" size={12} class="shrink-0" /> Back to Score Summary
		</button>

		<div class="flex items-center gap-2">
			<button
				onclick={onRetakeQuiz}
				class="flex items-center gap-1 text-xs text-(--text-gray) hover:text-(--sucess) transition-colors cursor-pointer whitespace-nowrap shrink-0"
			>
				<Icon name="FaRotateLeft" size={11} class="shrink-0" /> Retake
			</button>
		</div>
	</div>

	<div class="mb-6">
		<h2 class="text-xl sm:text-2xl font-bold text-(--text-light) mb-1">
			Detailed Answer History & Explanations
		</h2>
		<p class="text-xs sm:text-sm text-(--text-gray)">
			Review each question to understand why the correct answer is right and master these core concepts.
		</p>
	</div>

	<div class="flex items-center gap-2 mb-6 border-b border-(--border-light) pb-3 flex-wrap">
		<button
			onclick={() => (filter = 'all')}
			class={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
				filter === 'all'
					? 'bg-(--sucess) text-white'
					: 'border border-(--border-light) bg-(--pixel) text-(--text-light) hover:bg-(--pixel-hover)'
			}`}
		>
			All Questions ({history.length})
		</button>

		<button
			onclick={() => (filter = 'correct')}
			class={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
				filter === 'correct'
					? 'bg-green-600 text-white'
					: 'border border-(--border-light) bg-(--pixel) text-green-500 hover:bg-(--pixel-hover)'
			}`}
		>
			<Icon name="FaCheckCircle" size={12} class="shrink-0" /> Correct ({correctCount})
		</button>

		<button
			onclick={() => (filter = 'incorrect')}
			class={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
				filter === 'incorrect'
					? 'bg-red-600 text-white'
					: 'border border-(--border-light) bg-(--pixel) text-red-400 hover:bg-(--pixel-hover)'
			}`}
		>
			<Icon name="FaTimesCircle" size={12} class="shrink-0" /> Incorrect ({incorrectCount})
		</button>
	</div>

	<div class="flex flex-col gap-6">
		{#each filteredHistory as item, index (item.question.id ?? index)}
			{@const question = item.question}
			{@const selectedAnswer = item.selectedAnswer}
			{@const isCorrect = item.isCorrect}

			<div
				class={`p-4 sm:p-5 rounded-xl border transition-all ${
					isCorrect ? 'border-green-500/30 bg-green-500/[0.02]' : 'border-red-500/30 bg-red-500/[0.02]'
				}`}
			>
				<div class="flex items-center justify-between gap-2 mb-3 flex-wrap">
					<div class="flex items-center gap-2">
						<span class="font-bold text-xs text-(--text-gray)">#{index + 1}</span>
						<div
							class="flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium bg-(--pixel) text-(--text-light) border border-(--border-light) whitespace-nowrap shrink-0"
						>
							<TopicIcon
								categoryId={question.category}
								size={12}
								class="w-4 h-4 rounded-sm border-0 bg-transparent shrink-0"
							/>
							<span>{question.categoryName}</span>
						</div>
					</div>

					<span
						class={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
							isCorrect
								? 'bg-green-500/15 text-green-400 border border-green-500/30'
								: 'bg-red-500/15 text-red-400 border border-red-500/30'
						}`}
					>
						{#if isCorrect}
							<Icon name="FaCheck" size={10} class="shrink-0" /> Correct
						{:else}
							<Icon name="FaXmark" size={10} class="shrink-0" /> Incorrect
						{/if}
					</span>
				</div>

				<h3 class="font-semibold text-sm sm:text-base text-(--text-light) mb-3 leading-relaxed">
					<FormattedText text={question.question} />
				</h3>

				{#if question.codeSnippet}
					<CodeSnippet code={question.codeSnippet} language={question.language || question.category} />
				{/if}

				<div class="grid grid-cols-1 gap-2 mb-4">
					{#each question.options as optText, optIdx}
						{@const isUserPick = selectedAnswer === optIdx}
						{@const isRightAnswer = optIdx === question.correctIndex}
						{@const optCardStyle = isRightAnswer
							? 'border-green-500/60 bg-green-500/10 text-green-300 font-medium opacity-100 shadow-[0_0_0_1px_rgba(34,197,94,0.2)]'
							: isUserPick && !isRightAnswer
								? 'border-red-500/60 bg-red-500/10 text-red-300 opacity-100 shadow-[0_0_0_1px_rgba(239,68,68,0.2)]'
								: 'border-(--border-light)/40 bg-transparent text-(--text-gray) opacity-60'}
						{@const pillStyle = isRightAnswer
							? 'bg-green-500 border-green-500 text-white'
							: isUserPick && !isRightAnswer
								? 'bg-red-500 border-red-500 text-white'
								: 'border-(--border-light) bg-(--pixel) text-(--text-gray)'}

						<div class={`p-2.5 sm:p-3 rounded-lg border text-xs sm:text-sm flex items-start gap-2.5 transition-colors ${optCardStyle}`}>
							<div class={`w-5 h-5 rounded flex items-center justify-center shrink-0 text-[11px] font-bold border ${pillStyle}`}>
								{OPTION_LABELS[optIdx]}
							</div>
							<span class="flex-1 pt-0.5 leading-relaxed text-(--text-light) min-w-0 break-words">
								<FormattedText text={optText} />
							</span>
							{#if isUserPick && !isRightAnswer}
								<span class="text-[10px] uppercase font-bold text-red-400 tracking-wider shrink-0 mt-0.5 whitespace-nowrap">
									Your Choice
								</span>
							{/if}
							{#if isRightAnswer}
								<span class="text-[10px] uppercase font-bold text-green-400 tracking-wider shrink-0 mt-0.5 whitespace-nowrap">
									Correct Answer
								</span>
							{/if}
						</div>
					{/each}
				</div>

				<div class="p-3.5 rounded-lg border border-(--border-light) bg-(--pixel)/60">
					<div class="flex items-center gap-1.5 mb-1.5 text-xs font-bold text-(--text-light)">
						<Icon name="FaLightbulb" class="text-yellow-400 shrink-0" size={13} />
						<span>Explanation:</span>
					</div>
					<p class="text-xs sm:text-sm text-(--text-light)/90 leading-relaxed">
						<FormattedText text={question.explanation} />
					</p>
				</div>
			</div>
		{/each}
	</div>

	<div class="flex items-center justify-between pt-6 mt-6 border-t border-(--border-light) flex-wrap gap-3">
		<button
			onclick={onBackToScore}
			class="text-xs sm:text-sm text-(--text-gray) hover:text-(--text-light) py-2 px-3 rounded-md hover:bg-(--pixel) transition-colors cursor-pointer whitespace-nowrap"
		>
			&larr; Back to Score Report
		</button>

		<div class="flex items-center gap-2 sm:gap-3 flex-wrap">
			<button
				onclick={onChangeTopics}
				class="text-xs sm:text-sm text-(--text-gray) hover:text-(--text-light) py-2 px-3 rounded-md hover:bg-(--pixel) transition-colors cursor-pointer whitespace-nowrap"
			>
				Change Topics
			</button>
			<button
				onclick={onRetakeQuiz}
				class="bg-(--sucess) hover:bg-(--sucess-hover) text-white font-semibold py-2 px-4 sm:px-5 rounded-md transition-all cursor-pointer text-xs sm:text-sm shadow-sm whitespace-nowrap"
			>
				Retake Quiz
			</button>
		</div>
	</div>
</div>
