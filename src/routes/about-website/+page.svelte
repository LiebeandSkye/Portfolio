<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import type { IconName } from '$lib/icons/iconData';

	const iconMap: Record<string, IconName> = {
		react: 'SiReact',
		vite: 'SiVite',
		node: 'SiNodedotjs',
		tailwind: 'SiTailwindcss',
		github: 'SiGithub',
		vercel: 'RiVercelFill',
		render: 'SiRender',
		gemini: 'SiGooglegemini',
		groq: 'RiRobot2Line'
	};

	const badgeStyles: Record<string, string> = {
		react: 'bg-[#149eca] text-white',
		vite: 'bg-[#646cff] text-white',
		node: 'bg-[#417e38] text-white',
		tailwind: 'bg-[#06b6d4] text-white',
		github: 'bg-[#24292f] text-white',
		vercel: 'bg-black text-white',
		render: 'bg-[#46e3b7] text-[#061b22]',
		gemini: 'bg-[#1a73e8] text-white',
		groq: 'bg-[#f55036] text-white'
	};

	const content = $derived(languageStore.t('aboutWebsitePage'));
	const navGroups = $derived<any[]>(content.navGroups || []);
	const navItems = $derived<any[]>(navGroups.flatMap((group) => group.items));

	let articleEl: HTMLElement | null = $state(null);
	let activeSection = $state('intro-why');

	$effect(() => {
		if (!articleEl || !navItems.length) return;
		activeSection = navItems[0]?.id || 'intro-why';

		const observer = new IntersectionObserver(
			(entries) => {
				const visibleEntry = entries
					.filter((entry) => entry.isIntersecting)
					.sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

				if (visibleEntry?.target.id) {
					activeSection = visibleEntry.target.id;
				}
			},
			{
				root: articleEl,
				rootMargin: '-12% 0px -72% 0px',
				threshold: [0.08, 0.25, 0.5]
			}
		);

		navItems.forEach(({ id }) => {
			const element = document.getElementById(id);
			if (element) observer.observe(element);
		});

		return () => observer.disconnect();
	});

	function scrollTo(id: string) {
		document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		activeSection = id;
	}

	function scrollToTop() {
		articleEl?.scrollTo({ top: 0, behavior: 'smooth' });
	}

	function scrollToBottom() {
		if (articleEl) articleEl.scrollTo({ top: articleEl.scrollHeight, behavior: 'smooth' });
	}

	function navItemClass(id: string) {
		return `w-full text-left px-3 py-2 rounded-md text-sm transition-colors font-medium ${
			activeSection === id
				? 'bg-(--pixel-hover) text-(--text-light)'
				: 'text-(--text-light) hover:bg-(--pixel-hover) cursor-pointer'
		}`;
	}
</script>

{#snippet imageBlock(image: { src: string; alt: string; title: string; caption: string })}
	<figure class="my-7 overflow-hidden rounded-lg border border-(--border-light) bg-(--pixel2)">
		<img src={image.src} alt={image.alt} class="w-full object-cover" loading="lazy" />
		<figcaption class="border-t border-(--border-light) p-4 text-sm text-(--text-gray)">
			<span class="font-semibold text-(--text-light)">{image.title}</span>
			<span class="block mt-1">{image.caption}</span>
		</figcaption>
	</figure>
{/snippet}

<div class="w-full h-full min-h-0 text-(--text-main) overflow-hidden">
	<div class="mx-auto flex h-full w-full max-w-[1600px]">
		<aside class="hidden lg:flex w-[280px] shrink-0 flex-col border-r border-(--border-light) bg-(--light)">
			<div class="px-7 py-6 border-b border-(--border-light)">
				<a
					href="/portfolio"
					class="inline-flex items-center gap-2 text-sm font-semibold text-(--text-gray) hover:text-(--text-light) transition-colors mb-7"
				>
					<Icon name="FaArrowLeft" /> {content.goBack}
				</a>
				<h1 class="text-2xl font-bold">{content.title}</h1>
			</div>

			<nav class="github-scrollbar flex-1 overflow-y-auto px-6 py-7">
				{#each navGroups as group (group.title)}
					<div class="mb-7">
						<h3 class="text-base font-bold text-(--text-gray) mb-4">{group.title}</h3>
						<ul class="flex flex-col gap-2">
							{#each group.items as item (item.id)}
								<li>
									<button onclick={() => scrollTo(item.id)} class={navItemClass(item.id)}>
										{item.label}
									</button>
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</nav>
		</aside>

		<main bind:this={articleEl} class="github-scrollbar flex-1 overflow-y-auto px-6 py-10 md:px-10 lg:px-12">
			<div class="mx-auto max-w-4xl">
				<div class="flex flex-col sm:flex-row sm:items-center justify-between border-b border-(--border-light) pb-7 mb-10 gap-4">
					<div>
						<h1 class="text-3xl md:text-4xl font-bold">{content.title}</h1>
						<p class="text-sm text-(--text-gray) mt-3 max-w-2xl">{content.subtitle}</p>
					</div>
					<a
						href="https://github.com/LiebeandSkye/Portfolio"
						target="_blank"
						rel="noopener noreferrer"
						class="inline-flex items-center gap-2 bg-[#238636] text-white px-3 py-1.5 rounded-md text-sm font-semibold hover:bg-[#2ea043] transition-colors"
					>
						<Icon name="IoCode" size={16} /> {content.sourceCode}
					</a>
				</div>

				<div class="text-[16px] leading-8 text-(--text-light)">
					<section id={content.sections.intro.id} class="scroll-mt-10 mb-14 border-b border-(--border-light) pb-12 last:border-b-0">
						<div class="font-semibold text-(--text-gray) mb-5">{content.sections.intro.step}</div>
						<h2 class="text-3xl md:text-4xl font-bold mb-6 text-(--text-light)">{content.sections.intro.title}</h2>
						{#each content.sections.intro.paragraphs as paragraph (paragraph)}
							<p class="mb-5">{paragraph}</p>
						{/each}
						<div class="rounded-lg border border-(--border-light) bg-(--pixel2) p-5 text-sm leading-7 text-(--text-gray)">
							{content.sections.intro.callout}
						</div>
					</section>

					<section id={content.sections.keyTech.id} class="scroll-mt-10 mb-14 border-b border-(--border-light) pb-12 last:border-b-0">
						<div class="font-semibold text-(--text-gray) mb-5">{content.sections.keyTech.step}</div>
						<h2 class="text-3xl md:text-4xl font-bold mb-6 text-(--text-light)">{content.sections.keyTech.title}</h2>
						<p class="mb-6">{content.sections.keyTech.p1}</p>
						<div class="flex flex-wrap gap-2">
							{#each content.techBadges as badge (badge.key)}
								{@const iconName = iconMap[badge.key]}
								<span class={`px-3 py-1.5 rounded-md font-semibold text-sm inline-flex items-center gap-2 ${badgeStyles[badge.key]}`}>
									{#if iconName}<Icon name={iconName} size={16} />{/if} {badge.label}
								</span>
							{/each}
						</div>
					</section>

					<section id={content.sections.design.id} class="scroll-mt-10 mb-14 border-b border-(--border-light) pb-12 last:border-b-0">
						<div class="font-semibold text-(--text-gray) mb-5">{content.sections.design.step}</div>
						<h2 class="text-3xl md:text-4xl font-bold mb-6 text-(--text-light)">{content.sections.design.title}</h2>
						{#each content.sections.design.paragraphs as paragraph (paragraph)}
							<p class="mb-5">{paragraph}</p>
						{/each}
						{@render imageBlock(content.sections.design.image)}
					</section>

					<section id={content.sections.extracting.id} class="scroll-mt-10 mb-14 border-b border-(--border-light) pb-12 last:border-b-0">
						<div class="font-semibold text-(--text-gray) mb-5">{content.sections.extracting.step}</div>
						<h2 class="text-3xl md:text-4xl font-bold mb-6 text-(--text-light)">{content.sections.extracting.title}</h2>
						{#each content.sections.extracting.paragraphs as paragraph (paragraph)}
							<p class="mb-5">{paragraph}</p>
						{/each}
						{@render imageBlock(content.sections.extracting.image)}
					</section>

					<section id={content.sections.theme.id} class="scroll-mt-10 mb-14 border-b border-(--border-light) pb-12 last:border-b-0">
						<div class="font-semibold text-(--text-gray) mb-5">{content.sections.theme.step}</div>
						<h2 class="text-3xl md:text-4xl font-bold mb-6 text-(--text-light)">{content.sections.theme.title}</h2>
						<p class="mb-4">{content.sections.theme.p1}</p>
						<ul class="list-disc pl-7 space-y-2">
							{#each content.sections.theme.points as point (point)}
								<li>{point}</li>
							{/each}
						</ul>
					</section>

					<section id={content.sections.responsive.id} class="scroll-mt-10 mb-14 border-b border-(--border-light) pb-12 last:border-b-0">
						<div class="font-semibold text-(--text-gray) mb-5">{content.sections.responsive.step}</div>
						<h2 class="text-3xl md:text-4xl font-bold mb-6 text-(--text-light)">{content.sections.responsive.title}</h2>
						{#each content.sections.responsive.paragraphs as paragraph (paragraph)}
							<p class="mb-5">{paragraph}</p>
						{/each}
					</section>

					{#each content.techSections as section (section.id)}
						{@const iconName = iconMap[section.icon]}
						<section id={section.id} class="scroll-mt-10 mb-14 border-b border-(--border-light) pb-12 last:border-b-0">
							<div class="font-semibold text-(--text-gray) mb-5">{section.step}</div>
							<h2 class="text-3xl md:text-4xl font-bold mb-6 text-(--text-light)">{section.title}</h2>
							<div class="mb-5 flex items-center gap-3">
								{#if iconName}
									<span class={`inline-flex h-10 w-10 items-center justify-center rounded-md ${badgeStyles[section.icon]}`}>
										<Icon name={iconName} size={20} />
									</span>
								{/if}
								<p class="text-sm font-semibold text-(--text-gray)">{section.summary}</p>
							</div>
							<p class="mb-5">{section.body}</p>
							{#if section.points}
								<ul class="list-disc pl-7 space-y-2">
									{#each section.points as point (point)}
										<li>{point}</li>
									{/each}
								</ul>
							{/if}
						</section>
					{/each}

					<section id={content.sections.welcome.id} class="scroll-mt-10 mb-14 border-b border-(--border-light) pb-12 last:border-b-0">
						<div class="font-semibold text-(--text-gray) mb-5">{content.sections.welcome.step}</div>
						<h2 class="text-3xl md:text-4xl font-bold mb-6 text-(--text-light)">{content.sections.welcome.title}</h2>
						<p class="mb-5">{content.sections.welcome.p1}</p>
						{@render imageBlock(content.sections.welcome.image)}
					</section>

					<section id={content.sections.portfolio.id} class="scroll-mt-10 mb-14 border-b border-(--border-light) pb-12 last:border-b-0">
						<div class="font-semibold text-(--text-gray) mb-5">{content.sections.portfolio.step}</div>
						<h2 class="text-3xl md:text-4xl font-bold mb-6 text-(--text-light)">{content.sections.portfolio.title}</h2>
						{#each content.sections.portfolio.paragraphs as paragraph (paragraph)}
							<p class="mb-5">{paragraph}</p>
						{/each}
						{@render imageBlock(content.sections.portfolio.image)}
					</section>

					<section id={content.sections.contact.id} class="scroll-mt-10 mb-14 border-b border-(--border-light) pb-12 last:border-b-0">
						<div class="font-semibold text-(--text-gray) mb-5">{content.sections.contact.step}</div>
						<h2 class="text-3xl md:text-4xl font-bold mb-6 text-(--text-light)">{content.sections.contact.title}</h2>
						<p class="mb-5">{content.sections.contact.p1}</p>
						{@render imageBlock(content.sections.contact.image)}
					</section>

					<section id={content.sections.sakupilot.id} class="scroll-mt-10 mb-14 border-b border-(--border-light) pb-12 last:border-b-0">
						<div class="font-semibold text-(--text-gray) mb-5">{content.sections.sakupilot.step}</div>
						<h2 class="text-3xl md:text-4xl font-bold mb-6 text-(--text-light)">{content.sections.sakupilot.title}</h2>
						{#each content.sections.sakupilot.paragraphs as paragraph (paragraph)}
							<p class="mb-5">{paragraph}</p>
						{/each}
						{@render imageBlock(content.sections.sakupilot.image)}
					</section>

					<section id={content.sections.multilanguage.id} class="scroll-mt-10 mb-14 border-b border-(--border-light) pb-12 last:border-b-0">
						<div class="font-semibold text-(--text-gray) mb-5">{content.sections.multilanguage.step}</div>
						<h2 class="text-3xl md:text-4xl font-bold mb-6 text-(--text-light)">{content.sections.multilanguage.title}</h2>
						<p class="mb-5">{content.sections.multilanguage.p1}</p>
						<div class="grid gap-4 md:grid-cols-2">
							{#each content.sections.multilanguage.images as image (image.src)}
								{@render imageBlock(image)}
							{/each}
						</div>
						<p class="mt-5">{content.sections.multilanguage.p2}</p>
					</section>

					<section id={content.sections.deployment.id} class="scroll-mt-10 mb-14 border-b border-(--border-light) pb-12 last:border-b-0">
						<div class="font-semibold text-(--text-gray) mb-5">{content.sections.deployment.step}</div>
						<h2 class="text-3xl md:text-4xl font-bold mb-6 text-(--text-light)">{content.sections.deployment.title}</h2>
						<p class="mb-6">{content.sections.deployment.p1}</p>
						<div class="grid sm:grid-cols-2 gap-3 mb-6">
							{#each content.sections.deployment.platforms as platform (platform.title)}
								<div class="rounded-lg border border-(--border-light) bg-(--pixel2) p-4">
									<div class="flex items-center gap-2 mb-2">
										<Icon name={platform.icon === 'vercel' ? 'RiVercelFill' : 'SiRender'} size={18} />
										<h3 class="font-semibold text-(--text-light)">{platform.title}</h3>
									</div>
									<p class="text-sm leading-6 text-(--text-gray)">{platform.desc}</p>
								</div>
							{/each}
						</div>
						<div class="rounded-lg border border-(--border-light) bg-[#1f2937] p-5 text-sm leading-relaxed text-[#d1d5db]">
							<Icon name="FaServer" class="inline mr-2" />
							{content.sections.deployment.note}
						</div>
					</section>

					<section id={content.sections.next.id} class="scroll-mt-10 mb-14 border-b border-(--border-light) pb-12 last:border-b-0">
						<div class="font-semibold text-(--text-gray) mb-5">{content.sections.next.step}</div>
						<h2 class="text-3xl md:text-4xl font-bold mb-6 text-(--text-light)">{content.sections.next.title}</h2>
						<p class="mb-5">{content.sections.next.p1}</p>
						<ul class="list-disc pl-7 space-y-2">
							{#each content.sections.next.points as point (point)}
								<li>{point}</li>
							{/each}
						</ul>
					</section>
				</div>
			</div>
		</main>

		<aside class="hidden xl:flex w-[300px] shrink-0 flex-col border-l border-(--border-light) bg-(--light) px-7 py-10 overflow-hidden">
			<div class="mb-8">
				<h3 class="text-2xl font-bold mb-4 text-(--text-light)">{content.whatsThis.title}</h3>
				<p class="text-[15px] text-(--text-gray) leading-7">
					{content.whatsThis.desc}
				</p>
			</div>

			<a
				href="https://github.com/LiebeandSkye/Portfolio"
				target="_blank"
				rel="noopener noreferrer"
				class="w-full flex items-center justify-center gap-2 bg-[#f6f8fa] text-[#24292f] border border-[rgba(31,35,40,0.15)] px-4 py-2 rounded-md text-sm font-semibold hover:bg-[#f3f4f6] transition-colors mb-12"
			>
				<Icon name="SiGithub" size={16} /> {content.viewOnGithub}
			</a>

			<div class="flex flex-col gap-6">
				<button onclick={scrollToTop} class="inline-flex items-center gap-2 text-sm text-[#2f81f7] hover:underline w-fit cursor-pointer">
					<Icon name="FaArrowUp" /> {content.goToTop}
				</button>
				<button onclick={scrollToBottom} class="inline-flex items-center gap-2 text-sm text-[#2f81f7] hover:underline w-fit cursor-pointer">
					<Icon name="FaArrowDown" /> {content.goToBottom}
				</button>
			</div>
		</aside>
	</div>
</div>
