<script lang="ts">
	interface Props {
		onStart: () => void;
	}

	let { onStart }: Props = $props();
</script>

<div
	class="border border-(--border-light) w-full py-4 px-4 sm:px-6 flex flex-col items-center justify-center min-h-[460px] text-center"
>
	<div class="w-full flex items-center justify-between text-xs text-(--text-light) mb-6 pb-2">
		<p class="whitespace-nowrap">
			Kry-Rithisak<span class="text-(--text-gray)"> / </span>DevQuiz<span class="text-(--text-gray)">.svelte</span>
		</p>
	</div>

	<div class="max-w-2xl mx-auto flex flex-col items-center my-4">
		<h1 class="text-3xl sm:text-4xl font-bold tracking-tight text-(--text-light) mb-4">
			Welcome to Dev Quiz
		</h1>

		<div class="w-full h-[1px] bg-(--border-light) mb-8"></div>

		<div class="flex flex-col gap-5 text-sm sm:text-base text-(--text-gray) leading-relaxed">
			<p>
				As developers, there's always a ton to keep in mind. Like any skill, memory needs regular practice.
				I've always enjoyed using quizzes and flashcards to sharpen my brain for those tricky concepts, so
				I went ahead and built my own.
			</p>

			<p>
				No difficulty levels here! questions are pulled at random, mixing everything from beginner to advanced.
			</p>

			<p class="text-base sm:text-lg font-semibold text-(--text-light) pt-2">
				Have Fun 💪
			</p>
		</div>

		<div
			class="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs md:text-sm text-(--text-gray) my-6 sm:my-8 tracking-wide font-medium"
		>
			<span class="whitespace-nowrap">Pick a topic</span>
			<span class="text-(--sucess) font-bold">&gt;</span>
			<span class="whitespace-nowrap">Set question count</span>
			<span class="text-(--sucess) font-bold">&gt;</span>
			<span class="text-(--text-light) font-semibold whitespace-nowrap">START</span>
		</div>

		<button
			onclick={onStart}
			class="bg-(--sucess) hover:bg-(--sucess-hover) text-white font-semibold py-2 px-6 rounded-lg shadow-sm hover:shadow transition-all duration-200 cursor-pointer transform active:translate-y-0 text-sm sm:text-base flex items-center justify-center gap-2 whitespace-nowrap"
		>
			Start Quiz
		</button>
	</div>
</div>
