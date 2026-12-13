<script lang="ts">
	import { languageStore } from '$lib/stores/language.svelte';

	const currentYear = new Date().getFullYear();

	function scrollToTop() {
		window.scrollTo({
			top: 0,
			behavior: 'smooth'
		});
	}
</script>

<div>
	<div
		class="w-full flex justify-center items-center px-8 py-3 pb-10 gap-4 flex-col-reverse md:flex-row"
	>
		<div class="flex items-center gap-2">
			<div
				class="border border-(--text-light) rounded-md w-10 h-9 flex items-center justify-center font-bold text-(--text-light)"
			>
				<a onclick={scrollToTop} href="/">K</a>
			</div>
			<p class="font-semibold text-(--text-gray) text-xs">
				© {currentYear} <span class="font-bold">{languageStore.t('name')}</span>
			</p>
		</div>
		<div class="flex items-center gap-3">
			<a
				href="/contact"
				onclick={scrollToTop}
				class="font-semibold text-(--text-gray) text-xs hover:text-(--sucess)"
			>
				{languageStore.t('links')?.contact}
			</a>
			<a
				class="font-semibold text-(--text-gray) text-xs hover:text-(--sucess)"
				href="https://www.linkedin.com/in/kry-rithisak-b2b66824a"
				target="_blank"
				rel="noopener noreferrer"
			>
				LinkedIn
			</a>
			<a
				class="font-semibold text-(--text-gray) text-xs hover:text-(--sucess)"
				href="https://github.com/LiebeandSkye"
				target="_blank"
				rel="noopener noreferrer"
			>
				Github
			</a>
			<a
				href="/about-website"
				onclick={scrollToTop}
				class="font-semibold text-(--text-gray) text-xs hover:text-(--sucess)"
			>
				{languageStore.t('aboutWebsite')}
			</a>
		</div>
	</div>
</div>
