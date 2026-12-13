<script lang="ts">
	import MainLayout from '$lib/components/MainLayout.svelte';
	import QuizWelcome from '$lib/components/quiz/QuizWelcome.svelte';
	import QuizTopicSelect from '$lib/components/quiz/QuizTopicSelect.svelte';
	import QuizPlay, { type QuizQuestion } from '$lib/components/quiz/QuizPlay.svelte';
	import QuizResult, { type QuizHistoryItem } from '$lib/components/quiz/QuizResult.svelte';
	import QuizReview from '$lib/components/quiz/QuizReview.svelte';
	import ConfirmQuitModal from '$lib/components/quiz/ConfirmQuitModal.svelte';
	import { QUIZ_CATEGORIES, QUIZ_QUESTIONS } from '$lib/data/quizData';

	function shuffleArray<T>(array: T[]): T[] {
		const arr = [...array];
		for (let i = arr.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[arr[i], arr[j]] = [arr[j], arr[i]];
		}
		return arr;
	}

	function shuffleQuestionOptions(question: QuizQuestion): QuizQuestion {
		const optionsWithMeta = question.options.map((opt, idx) => ({
			text: opt,
			isCorrect: idx === question.correctIndex
		}));
		const shuffledOptions = shuffleArray(optionsWithMeta);
		return {
			...question,
			options: shuffledOptions.map((item) => item.text),
			correctIndex: shuffledOptions.findIndex((item) => item.isCorrect)
		};
	}

	let step = $state<'welcome' | 'select' | 'quiz' | 'result' | 'review'>('welcome');
	let isQuitModalOpen = $state(false);
	let selectedCategories = $state<string[]>(QUIZ_CATEGORIES.map((c) => c.id));
	let questionCount = $state<number | 'All'>(10);
	let activeQuestions = $state<QuizQuestion[]>([]);
	let currentIndex = $state(0);
	let selectedAnswer = $state<number | null>(null);
	let history = $state<QuizHistoryItem[]>([]);
	let score = $state(0);

	const availableQuestions = $derived(
		(QUIZ_QUESTIONS as QuizQuestion[]).filter((q) => selectedCategories.includes(q.category))
	);

	function handleStartQuiz() {
		if (availableQuestions.length === 0) return;

		const shuffled = shuffleArray(availableQuestions);
		const count =
			questionCount === 'All'
				? shuffled.length
				: Math.min(Number(questionCount), shuffled.length);

		const quizBatch = shuffled.slice(0, count).map(shuffleQuestionOptions);

		activeQuestions = quizBatch;
		currentIndex = 0;
		selectedAnswer = null;
		history = [];
		score = 0;
		step = 'quiz';
	}

	function handleSelectAnswer(optionIndex: number) {
		if (selectedAnswer !== null) return;
		const currentQ = activeQuestions[currentIndex];
		const isCorrect = optionIndex === currentQ.correctIndex;

		selectedAnswer = optionIndex;
		if (isCorrect) score += 1;

		history = [
			...history,
			{
				question: currentQ,
				selectedAnswer: optionIndex,
				isCorrect
			}
		];
	}

	function handleNextQuestion() {
		if (currentIndex < activeQuestions.length - 1) {
			currentIndex += 1;
			selectedAnswer = null;
		} else {
			step = 'result';
		}
	}

	function handleConfirmQuit() {
		isQuitModalOpen = false;
		step = 'welcome';
	}
</script>

<MainLayout>
	<div class="flex flex-col gap-6">
		{#if step === 'welcome'}
			<QuizWelcome onStart={() => (step = 'select')} />
		{:else if step === 'select'}
			<QuizTopicSelect
				{selectedCategories}
				onSelectedCategoriesChange={(cats) => (selectedCategories = cats)}
				{questionCount}
				onQuestionCountChange={(cnt) => (questionCount = cnt)}
				totalAvailableQuestions={QUIZ_QUESTIONS.length}
				onStartQuiz={handleStartQuiz}
				onBack={() => (step = 'welcome')}
			/>
		{:else if step === 'quiz' && activeQuestions.length > 0}
			<QuizPlay
				question={activeQuestions[currentIndex]}
				{currentIndex}
				totalQuestions={activeQuestions.length}
				{selectedAnswer}
				onSelectAnswer={handleSelectAnswer}
				onNextQuestion={handleNextQuestion}
				onQuitQuiz={() => (isQuitModalOpen = true)}
			/>
		{:else if step === 'result'}
			<QuizResult
				{score}
				totalQuestions={activeQuestions.length}
				{history}
				onViewResults={() => (step = 'review')}
				onRetakeQuiz={handleStartQuiz}
				onChangeTopics={() => (step = 'select')}
			/>
		{:else if step === 'review'}
			<QuizReview
				{history}
				onBackToScore={() => (step = 'result')}
				onRetakeQuiz={handleStartQuiz}
				onChangeTopics={() => (step = 'select')}
			/>
		{/if}
	</div>

	<ConfirmQuitModal
		isOpen={isQuitModalOpen}
		onCancel={() => (isQuitModalOpen = false)}
		onConfirm={handleConfirmQuit}
		currentQuestion={currentIndex + 1}
		totalQuestions={activeQuestions.length}
	/>
</MainLayout>
