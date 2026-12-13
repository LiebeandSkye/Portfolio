<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import TopicIcon from '$lib/components/quiz/TopicIcon.svelte';
	import type { QuizQuestion } from '$lib/components/quiz/QuizPlay.svelte';

	export interface QuizHistoryItem {
		question: QuizQuestion;
		selectedAnswer: number;
		isCorrect: boolean;
	}

	interface Props {
		score: number;
		totalQuestions: number;
		history: QuizHistoryItem[];
		onViewResults: () => void;
		onRetakeQuiz: () => void;
		onChangeTopics: () => void;
	}

	let {
		score,
		totalQuestions,
		history,
		onViewResults,
		onRetakeQuiz,
		onChangeTopics
	}: Props = $props();

	const percentage = $derived(Math.round((score / totalQuestions) * 100));
	const incorrectCount = $derived(totalQuestions - score);

	const categoryStats = $derived(
		Object.values(
			history.reduce<Record<string, { id: string; name: string; correct: number; total: number }>>(
				(acc, item) => {
					const catId = item.question.category;
					const catName = item.question.categoryName;
					if (!acc[catId]) {
						acc[catId] = { id: catId, name: catName, correct: 0, total: 0 };
					}
					acc[catId].total += 1;
					if (item.isCorrect) acc[catId].correct += 1;
					return acc;
				},
				{}
			)
		)
	);

	const mastery = $derived.by(() => {
		if (percentage === 100) {
			return {
				title: 'Perfect Score! Absolute Master',
				desc: 'You demonstrated complete mastery across all tested developer domains!',
				badgeColor: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
			};
		}
		if (percentage >= 80) {
			return {
				title: 'Excellent Performance!',
				desc: 'You have a deep and solid understanding of these core technologies.',
				badgeColor: 'text-blue-400 border-blue-500/30 bg-blue-500/10'
			};
		}
		if (percentage >= 60) {
			return {
				title: 'Well Done! On the Path to Mastery',
				desc: 'Solid foundation. A quick review will make you unstoppable.',
				badgeColor: 'text-purple-400 border-purple-500/30 bg-purple-500/10'
			};
		}
		return {
			title: 'Good Effort! Keep Practicing',
			desc: 'Review your mistakes below to turn your knowledge gaps into strengths.',
			badgeColor: 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10'
		};
	});
</script>

<div class="border border-(--border-light) w-full py-8 px-4 sm:px-8 flex flex-col items-center">
	<div
		class="w-full flex items-center justify-between text-xs text-(--text-gray) mb-6 pb-2 border-b border-(--border-light)/40 flex-wrap gap-2"
	>
		<p class="whitespace-nowrap">
			Kry-Rithisak<span class="text-(--text-gray)"> / </span>DevQuiz<span class="text-(--text-gray)"> / Results</span>
		</p>
		<span
			class="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border border-(--border-light) bg-(--pixel) whitespace-nowrap shrink-0"
		>
			<Icon name="FaBrain" class="text-(--sucess)" size={12} /> Score Report
		</span>
	</div>

	<div class="max-w-xl w-full text-center flex flex-col items-center mb-8">
		<div
			class="w-16 h-16 rounded-full bg-(--sucess)/10 border border-(--sucess)/30 flex items-center justify-center text-(--sucess) mb-4"
		>
			<Icon name="FaTrophy" size={28} />
		</div>

		<div
			class={`px-3 py-1 rounded-full border text-xs sm:text-sm font-semibold mb-3 whitespace-nowrap text-center ${mastery.badgeColor}`}
		>
			{mastery.title}
		</div>

		<h1 class="text-4xl sm:text-5xl font-extrabold text-(--text-light) mb-2">
			{score} <span class="text-2xl text-(--text-gray) font-normal">/ {totalQuestions}</span>
		</h1>

		<p class="text-lg font-bold text-(--sucess) mb-2">{percentage}% Accuracy</p>

		<p class="text-xs sm:text-sm text-(--text-gray) max-w-md">{mastery.desc}</p>
	</div>

	<div class="grid grid-cols-2 gap-3 sm:gap-4 w-full max-w-lg mb-8">
		<div
			class="p-3 sm:p-4 rounded-xl border border-green-500/30 bg-green-500/5 flex items-center gap-2.5 sm:gap-3 min-w-0"
		>
			<Icon name="FaCheckCircle" class="text-green-400 shrink-0" size={22} />
			<div class="min-w-0 flex-1">
				<p class="text-xl sm:text-2xl font-bold text-green-400 leading-tight">{score}</p>
				<p class="text-[11px] sm:text-xs text-(--text-gray) font-medium whitespace-nowrap truncate">
					Correct Answers
				</p>
			</div>
		</div>

		<div
			class="p-3 sm:p-4 rounded-xl border border-red-500/30 bg-red-500/5 flex items-center gap-2.5 sm:gap-3 min-w-0"
		>
			<Icon name="FaTimesCircle" class="text-red-400 shrink-0" size={22} />
			<div class="min-w-0 flex-1">
				<p class="text-xl sm:text-2xl font-bold text-red-400 leading-tight">{incorrectCount}</p>
				<p class="text-[11px] sm:text-xs text-(--text-gray) font-medium whitespace-nowrap truncate">
					Incorrect Answers
				</p>
			</div>
		</div>
	</div>

	<div class="w-full max-w-lg mb-8 border border-(--border-light) rounded-xl p-4 sm:p-5 bg-(--pixel)/40">
		<h3 class="text-xs font-bold text-(--text-gray) uppercase tracking-wider mb-3">
			Topic Breakdown
		</h3>
		<div class="flex flex-col gap-3">
			{#each categoryStats as stats (stats.id)}
				{@const catPercent = Math.round((stats.correct / stats.total) * 100)}
				<div class="flex flex-col gap-1 text-xs">
					<div class="flex items-center justify-between text-(--text-light) gap-2">
						<div class="flex items-center gap-2 min-w-0">
							<TopicIcon
								categoryId={stats.id}
								size={12}
								class="w-4 h-4 rounded-xs border-0 bg-transparent shrink-0"
							/>
							<span class="font-medium truncate text-xs">{stats.name}</span>
						</div>
						<span class="font-mono text-(--text-gray) text-xs shrink-0 whitespace-nowrap">
							{stats.correct}/{stats.total} ({catPercent}%)
						</span>
					</div>
					<div class="w-full bg-(--border-light)/40 h-1.5 rounded-full overflow-hidden">
						<div
							class={`h-full rounded-full transition-all duration-300 ${
								catPercent >= 80
									? 'bg-green-500'
									: catPercent >= 50
										? 'bg-yellow-500'
										: 'bg-red-400'
							}`}
							style:width={`${catPercent}%`}
						></div>
					</div>
				</div>
			{/each}
		</div>
	</div>

	<div class="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3 w-full max-w-lg justify-center">
		<button
			onclick={onViewResults}
			class="w-full sm:w-auto bg-(--sucess) hover:bg-(--sucess-hover) text-white font-semibold py-2.5 px-4 sm:px-5 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-2 text-xs sm:text-sm shadow-sm whitespace-nowrap"
		>
			<Icon name="FaListCheck" size={13} class="shrink-0" />
			<span>View Results & Explanations</span>
			<Icon name="FaArrowRight" size={11} class="shrink-0" />
		</button>

		<button
			onclick={onRetakeQuiz}
			class="w-full sm:w-auto border border-(--border-light) bg-(--pixel) hover:bg-(--pixel-hover) text-(--text-light) font-semibold py-2.5 px-4 sm:px-5 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 text-xs sm:text-sm whitespace-nowrap"
		>
			<Icon name="FaRotateLeft" size={12} class="shrink-0" />
			<span>Retake Quiz</span>
		</button>

		<button
			onclick={onChangeTopics}
			class="w-full sm:w-auto text-xs text-(--text-gray) hover:text-(--text-light) py-2 px-3 transition-colors cursor-pointer text-center whitespace-nowrap"
		>
			Change Topics
		</button>
	</div>
</div>
