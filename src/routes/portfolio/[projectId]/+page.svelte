<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { browser } from '$app/environment';
	import Projects from '$lib/data/projects';
	import Kry_rithisak from '$lib/assets/Kry_Rithisak.optimized.jpg';
	import Icon from '$lib/components/ui/Icon.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';
	import PrivateRepoModal from '$lib/components/project/PrivateRepoModal.svelte';
	import { languageStore } from '$lib/stores/language.svelte';
	import { notificationStore } from '$lib/stores/notification.svelte';
	import { LANGUAGE_STYLES } from '$lib/utils/projectLanguages';
	import { ICON_DATA, type IconName } from '$lib/icons/iconData';

	const projectId = $derived(page.params.projectId);
	const project = $derived(Projects.find((p) => String(p.id) === String(projectId)));

	let activeTab = $state<'readme' | 'screenshots'>('readme');
	let privateModalOpen = $state(false);

	$effect(() => {
		void projectId;
		activeTab = 'readme';
		if (browser) window.scrollTo(0, 0);
	});

	function handleCodeClick() {
		if (project && project.code === false) {
			privateModalOpen = true;
		} else if (project && typeof project.code === 'string') {
			window.open(project.code, '_blank', 'noopener,noreferrer');
		}
	}

	const languageBreakdown = $derived(
		project
			? Object.entries(project.percent || {})
					.filter(([, percent]) => Number(percent) > 0)
					.map(([key, percent]) => {
						const normalizedKey = key.toLowerCase();
						return {
							key,
							percent,
							label:
								LANGUAGE_STYLES[normalizedKey]?.label ||
								(project.languages as unknown as Record<string, string | undefined>)?.[key] ||
								(project.languages as unknown as Record<string, string | undefined>)?.[normalizedKey] ||
								key,
							color: LANGUAGE_STYLES[normalizedKey]?.color || '#8b949e'
						};
					})
			: []
	);

	const currentUrl = $derived(browser ? window.location.href : page.url.href);
	const shareLinks = $derived({
		twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}`,
		whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(currentUrl)}`,
		facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`,
		linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`
	});

	function isIconName(val: unknown): val is IconName {
		return typeof val === 'string' && val in ICON_DATA;
	}
</script>

{#if !project}
	<div class="p-20 text-center text-(--text-light)">Project Not Found</div>
{:else}
	{@const info = project.Information as any}
	<div class="min-h-screen text-(--text-light) font-sans relative px-0 sm:px-0 md:px-20">
		<!-- Top Nav -->
		<div class="flex items-center gap-3 px-4 md:px-8 py-3 text-sm text-(--text-gray)">
			<button
				onclick={() => goto('/portfolio')}
				class="flex items-center gap-1 hover:text-[#388bfd] hover:underline cursor-pointer"
			>
				<Icon name="FaArrowLeft" size={10} /> Go Back
			</button>
		</div>

		<!-- Header Area -->
		<div class="px-4 md:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
			<div class="flex items-center gap-3">
				<img
					src={Kry_rithisak}
					loading="lazy"
					width="36"
					height="36"
					alt="Profile"
					class="w-9 h-9 rounded-full border border-(--border-light) object-cover"
				/>
				<h1 class="text-xl font-semibold flex items-center gap-2">
					<span class="text-(--text-light) hover:underline cursor-pointer">{project.title}</span>
					<span
						class="text-[12px] border border-(--border-light) text-(--text-gray) px-2 py-0.5 rounded-full items-center flex"
					>
						{project.code === false ? 'Private' : 'Public'}
					</span>
				</h1>
			</div>

			<div class="flex items-center gap-2">
				<span class="text-xs text-(--text-gray)">{languageStore.t('share')}</span>
				<a
					href={shareLinks.twitter}
					target="_blank"
					rel="noreferrer"
					aria-label="Share on X"
					class="p-2 border border-(--border-light) rounded-full text-(--text-gray) hover:text-[#388bfd] transition-all"
				>
					<Icon name="RiTwitterXFill" />
				</a>
				<a
					href={shareLinks.whatsapp}
					target="_blank"
					rel="noreferrer"
					aria-label="Share on WhatsApp"
					class="p-2 border border-(--border-light) rounded-full text-(--text-gray) hover:text-[#388bfd] transition-all"
				>
					<Icon name="RiWhatsappFill" />
				</a>
				<a
					href={shareLinks.facebook}
					target="_blank"
					rel="noreferrer"
					aria-label="Share on Facebook"
					class="p-2 border border-(--border-light) rounded-full text-(--text-gray) hover:text-[#388bfd] transition-all"
				>
					<Icon name="FaFacebook" />
				</a>
				<a
					href={shareLinks.linkedin}
					target="_blank"
					rel="noreferrer"
					aria-label="Share on LinkedIn"
					class="p-2 border border-(--border-light) rounded-full text-(--text-gray) hover:text-[#388bfd] transition-all"
				>
					<Icon name="FaLinkedin" />
				</a>
				<CopyButton
					class="border border-(--border-light) rounded-full"
					text={currentUrl}
					onCopy={() => notificationStore.addNotification(languageStore.t('copyMessage'), 'success')}
				/>
			</div>
		</div>

		<!-- Action Bar -->
		<div class="px-4 md:px-8 flex items-center gap-3 mb-8">
			{#if project.demo}
				<a
					href={project.demo}
					target="_blank"
					rel="noreferrer"
					class="bg-[#1f6feb] hover:bg-[#388bfd] text-white px-4 py-1.5 rounded-md text-sm font-semibold flex items-center gap-2 transition-all"
				>
					<Icon name="BsLayersHalf" /> {languageStore.t('viewDemo')}
				</a>
			{/if}
			<button
				onclick={handleCodeClick}
				class="bg-[#238636] hover:bg-[#2ea043] text-white px-4 py-1.5 rounded-md text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer"
			>
				<Icon name="FiCode" /> {languageStore.t('sourceCode')}
			</button>
		</div>

		<div class="px-0 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 pb-20">
			<!-- LEFT CONTENT -->
			<div class="lg:col-span-8">
				<div class="border border-(--border-light) rounded-md overflow-visible">
					<div class="sticky top-0 z-10 flex border-b border-(--border-light) rounded-t-md bg-(--pixel)">
						<button
							onclick={() => (activeTab = 'readme')}
							class={`bg-(--pixel) flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all border-b-2 cursor-pointer ${
								activeTab === 'readme'
									? 'border-[#f78166] text-(--text-light)'
									: 'border-transparent text-(--text-gray) hover:text-(--text-light) hover:bg-(--pixel-hover)'
							}`}
						>
							<Icon name="MdOutlineLibraryBooks" /> Readme
						</button>
						<button
							onclick={() => (activeTab = 'screenshots')}
							class={`bg-(--pixel) flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all border-b-2 cursor-pointer ${
								activeTab === 'screenshots'
									? 'border-[#f78166] text-(--text-light)'
									: 'border-transparent text-(--text-gray) hover:text-(--text-light) hover:bg-(--pixel-hover)'
							}`}
						>
							<Icon name="MdOutlinePhotoLibrary" /> Screenshots
						</button>
					</div>

					<div class="p-6 md:p-10">
						{#if activeTab === 'readme'}
							<div class="space-y-10">
								<section>
									<h2 class="text-3xl font-bold pb-4">
										{languageStore.t(`projects.${project.langKey}.Information.title`)}
									</h2>
									<p class="text-(--text-light) text-lg leading-relaxed pb-10 md:pb-14 border-b border-(--border-light)">
										{languageStore.t(`projects.${project.langKey}.Information.description`)}
									</p>
								</section>

								<section>
									<h3 class="text-2xl font-bold mb-6">
										{languageStore.t(`projects.${project.langKey}.Information.coreFeatures.title`)}
									</h3>
									<ul class="space-y-4">
										{#each Object.keys(info.coreFeatures || {}).filter((k) => k !== 'title') as featureKey (featureKey)}
											<li class="flex gap-2.5 text-(--text-light) items-start">
												<span class="text-(--text-light) select-none leading-relaxed">•</span>
												<span class="leading-relaxed">
													<strong class="text-(--text-light)">
														{languageStore.t(
															`projects.${project.langKey}.Information.coreFeatures.${featureKey}.title`
														)}
													</strong>
													{' – '}
													{languageStore.t(
														`projects.${project.langKey}.Information.coreFeatures.${featureKey}.description`
													)}
												</span>
											</li>
										{/each}
									</ul>
								</section>

								{#if info.HowItWorks}
									<section>
										<h3 class="text-2xl font-bold mb-6">{languageStore.t('projects.titles.how')}</h3>
										<div class="space-y-6">
											{#each Object.keys(info.HowItWorks.steps || {}) as stepKey, i (stepKey)}
												<div class="flex gap-3">
													<span class="font-bold text-(--text-light)">{i + 1}.</span>
													<p class="text-(--text-light)">
														<strong class="text-(--text-light)">
															{languageStore.t(
																`projects.${project.langKey}.Information.howItWorks.${stepKey}.title`
															)}
														</strong>
														{' – '}
														{languageStore.t(
															`projects.${project.langKey}.Information.howItWorks.${stepKey}.description`
														)}
													</p>
												</div>
											{/each}
										</div>
									</section>
								{/if}

								<section>
									<h3 class="text-2xl font-bold border-b border-(--border-light) pb-4 mb-8">
										{languageStore.t('projects.titles.built')}
									</h3>
									<div class="space-y-5 md:space-y-10">
										{#each [
											{ title: languageStore.t('projects.titles.frameworks'), items: info.HowIBuiltIt?.frameworks, langPath: `projects.${project.langKey}.Information.howIBuiltIt.frameworks` },
											{ title: languageStore.t('projects.titles.styling'), items: info.HowIBuiltIt?.Styles, langPath: `projects.${project.langKey}.Information.howIBuiltIt.styles` },
											{ title: languageStore.t('projects.titles.api'), items: info.HowIBuiltIt?.Api, langPath: `projects.${project.langKey}.Information.howIBuiltIt.api` }
										] as sec}
											{#if sec.items}
												<div class="mt-8">
													<h4 class="text-md font-semibold mb-4 text-(--text-light)">{sec.title}</h4>
													<div class="space-y-4">
														{#each Object.keys(sec.items) as itemKey (itemKey)}
															{@const item = sec.items[itemKey]}
															<div
																class="flex items-center gap-4 p-3 rounded-lg border border-(--border-light) bg-(--pixel)"
															>
																<div class="text-2xl" style:color={item.color || '#388bfd'}>
																	{#if isIconName(item.icon)}
																		<Icon name={item.icon} />
																	{:else}
																		<img src={item.icon} alt="" class="w-8 h-8" />
																	{/if}
																</div>
																<div>
																	<p class="text-sm font-bold">
																		{languageStore.t(`${sec.langPath}.${itemKey}.name`)}
																	</p>
																	<p class="text-xs text-[#8b949e]">
																		{languageStore.t(`${sec.langPath}.${itemKey}.description`)}
																	</p>
																</div>
															</div>
														{/each}
													</div>
												</div>
											{/if}
										{/each}
									</div>
								</section>
							</div>
						{:else}
							<div class="flex flex-col gap-6">
								{#if info.screenshots}
									{#each Object.values(info.screenshots) as src, i (i)}
										<div class="w-full border border-(--border-light) rounded-lg overflow-hidden bg-(--pixel)">
											<img src={String(src)} alt={`Screenshot ${i}`} class="w-full h-auto block" />
										</div>
									{/each}
								{/if}
							</div>
						{/if}
					</div>
				</div>
			</div>

			<!-- RIGHT SIDEBAR -->
			<div class="lg:col-span-4 space-y-8 h-fit">
				<div>
					<h4 class="font-semibold text-sm mb-3 text-(--text-light)">About</h4>
					<p class="text-sm text-(--text-light) leading-relaxed mb-4">{project.description}</p>
					<div class="flex flex-wrap gap-2 mb-6">
						{#each project.tags as tag (tag)}
							<span
								class="text-[12px] text-[#58a6ff] bg-[#388bfd1a] px-3 py-0.5 rounded-full border border-[#388bfd66] select-none hover:bg-[#388bfd] transition-all hover:text-white"
							>
								{tag}
							</span>
						{/each}
					</div>
					<div class="space-y-2">
						{#if project.designed}
							<div class="flex items-center gap-2 text-xs text-(--text-gray)">
								<Icon name="GoCheck" class="text-[#3fb950]" /> Designed
							</div>
						{/if}
						{#if project.developed}
							<div class="flex items-center gap-2 text-xs text-(--text-gray)">
								<Icon name="GoCheck" class="text-[#3fb950]" /> Developed
							</div>
						{/if}
					</div>
				</div>

				<hr class="border-(--border-light)" />

				<div>
					<h4 class="font-semibold text-sm mb-4 text-(--text-light)">{project.summary.title}</h4>
					<div class="space-y-4">
						<div class="flex items-start gap-3">
							<div class="mt-1"><Icon name="FiCode" color="#3fb950" /></div>
							<div>
								<p class="text-[13px] font-bold text-(--text-light)">Frameworks & Libraries</p>
								<p class="text-[12px] text-(--text-gray)">{project.summary.framework}</p>
							</div>
						</div>
						<div class="flex items-start gap-3">
							<div class="mt-1"><Icon name="FiCode" color="#3fb950" /></div>
							<div>
								<p class="text-[13px] font-bold text-(--text-light)">Styling & UI</p>
								<p class="text-[12px] text-(--text-gray)">{project.summary.style}</p>
							</div>
						</div>
						<div class="flex items-start gap-3">
							<div class="mt-1"><Icon name="FiCode" color="#3fb950" /></div>
							<div>
								<p class="text-[13px] font-bold text-(--text-light)">CMS & APIs</p>
								<p class="text-[12px] text-(--text-gray)">{project.summary.API}</p>
							</div>
						</div>
					</div>
				</div>

				<hr class="border-(--border-light)" />

				<div>
					<h4 class="font-semibold text-sm mb-4 text-(--text-light)">Languages</h4>
					<div class="h-2 w-full flex rounded-full overflow-hidden mb-4 bg-[#30363d]">
						{#each languageBreakdown as language (language.key)}
							<div style:width={`${language.percent}%`} style:background-color={language.color}></div>
						{/each}
					</div>
					<div class="grid grid-cols-2 gap-y-2">
						{#each languageBreakdown as language (language.key)}
							<div class="flex items-center gap-2 text-[12px] font-medium">
								<Icon name="GoDotFill" color={language.color} />
								<span class="text-(--text-light)">{language.label}</span>
								<span class="text-(--text-light)">{language.percent}%</span>
							</div>
						{/each}
					</div>
				</div>
			</div>
		</div>

		<PrivateRepoModal
			isOpen={privateModalOpen}
			onClose={() => (privateModalOpen = false)}
			projectTitle={project.title}
		/>
	</div>
{/if}
