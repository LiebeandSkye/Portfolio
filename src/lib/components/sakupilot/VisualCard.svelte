<script lang="ts">
	import { fade, fly } from 'svelte/transition';
	import { portal } from '$lib/actions/portal';
	import Icon from '$lib/components/ui/Icon.svelte';

	import cambodiaThumb from '$lib/assets/DiscoverCambodia/WebsiteThumbnail.webp';
	import Memory1 from '$lib/assets/AI_MemoryPorter/Memory1.png';
	import Memory2 from '$lib/assets/AI_MemoryPorter/Memory2.png';
	import nebulaThumb from '$lib/assets/Nebula/WebsiteThumbnail.jpg';
	import nebulaScreenshot1 from '$lib/assets/Nebula/screenshot1.jpg';
	import sakiKaraokeThumb from '$lib/assets/SakiKaraoke/WebsiteThumbnail.png';
	import charmStoreThumb from '$lib/assets/charmstorekh/WebsiteThumbnail.png';
	import sakuWebsiteScreenshot from '$lib/assets/Saku/Website_Screenshot.png';
	import sakuCardsTab from '$lib/assets/Saku/cards_tab.png';
	import sakuReadingTab from '$lib/assets/Saku/reading_tab.png';
	import sakuJishoTab from '$lib/assets/Saku/jisho_tab.png';
	import orgiThumb from '$lib/assets/Orgi/OrgiThumbnail.png';
	import orgiHomepage from '$lib/assets/Orgi/Orgi_homepage.png';
	import orgiFeedpage from '$lib/assets/Orgi/Orgi_feedpage.png';
	import orgiBookpage from '$lib/assets/Orgi/Orgi_bookpage.png';

	interface VisualImage {
		url: string;
		title: string;
		caption?: string;
		sourceUrl?: string;
		sourceName?: string;
	}

	const PORTFOLIO_VISUAL_GALLERIES: { keywords: string[]; source: string; images: VisualImage[] }[] = [
		{
			keywords: ['saku app', 'saku widget', 'anki', 'flashcard', 'saku •', 'graded reader', 'jisho'],
			source: 'Portfolio • Saku App',
			images: [
				{
					url: sakuWebsiteScreenshot,
					title: 'Saku App Showcase & Simulator',
					caption: 'Android home screen & lock screen flashcard widget synced with AnkiDroid.'
				},
				{
					url: sakuCardsTab,
					title: 'Spaced Repetition Cards Tab',
					caption: 'Direct SQLite ContentProvider IPC card review interface.'
				},
				{
					url: sakuReadingTab,
					title: 'AI Graded Reader',
					caption: 'Tailored Japanese reading passages generated from due vocabulary.'
				},
				{
					url: sakuJishoTab,
					title: 'Offline Jisho Dictionary',
					caption: 'Instant offline Japanese dictionary lookup & furigana toggle.'
				}
			]
		},
		{
			keywords: ['orgi', 'media curation', 'orgi picks', ' cinematic', 'mangadex', 'tmdb'],
			source: 'Portfolio • Orgi Platform',
			images: [
				{
					url: orgiThumb,
					title: 'Orgi — Cinematic & Literary Discovery',
					caption: 'Unified discovery platform for movies, TV, anime, and manga.'
				},
				{
					url: orgiHomepage,
					title: 'Orgi Homepage & Picks Wizard',
					caption: '3-step psychological recommendation wizard with Upstash Redis caching.'
				},
				{
					url: orgiFeedpage,
					title: 'Orgi Curated Feed & Verdicts',
					caption: 'AI-powered editorial verdicts and taste profiles.'
				},
				{
					url: orgiBookpage,
					title: 'Literary & Manga Overlay',
					caption: 'In-place modal overlays with score rings and synopses.'
				}
			]
		},
		{
			keywords: ['nebula', 'project nebula', 'gnosia', 'social deduction'],
			source: 'Portfolio • Project Nebula',
			images: [
				{
					url: nebulaThumb,
					title: 'Project Nebula — Multiplayer Deduction',
					caption: 'Real-time Socket.IO social deduction game inspired by Gnosia.'
				},
				{
					url: nebulaScreenshot1,
					title: 'Nebula Live Discussion & Voting Loop',
					caption: 'Synchronized day discussion, voting, and night role abilities.'
				}
			]
		},
		{
			keywords: ['sakikaraoke', 'karaoke', 'lyric sync', 'lrclib'],
			source: 'Portfolio • SakiKaraoke',
			images: [
				{
					url: sakiKaraokeThumb,
					title: 'SakiKaraoke — Collaborative Room',
					caption: 'Real-time WebSocket synchronized playback and timestamped lyrics.'
				}
			]
		},
		{
			keywords: ['charm store', 'charmstore', 'e-commerce', 'stationery'],
			source: 'Portfolio • Charm Store KH',
			images: [
				{
					url: charmStoreThumb,
					title: 'Charm Store KH — Online Store & Builder',
					caption: 'Next.js e-commerce store with custom page-builder admin dashboard.'
				}
			]
		},
		{
			keywords: ['memoryporter', 'memory porter', 'context packer'],
			source: 'Portfolio • AI MemoryPorter',
			images: [
				{
					url: Memory1,
					title: 'AI MemoryPorter Interface',
					caption: '100% client-side context packer converting JSON exports into token-optimized Markdown.'
				},
				{
					url: Memory2,
					title: 'Token-Optimized Markdown Export',
					caption: 'Zero external APIs — privacy-first browser File API processing.'
				}
			]
		},
		{
			keywords: ['discover cambodia', 'cambodia tourism'],
			source: 'Portfolio • Discover Cambodia',
			images: [
				{
					url: cambodiaThumb,
					title: 'Discover Cambodia Tourism Portal',
					caption: 'Province guides, cultural heritage, and live OpenWeatherMap integration.'
				}
			]
		}
	];

	const webVisualCache = new Map<string, VisualImage[]>();

	function matchPortfolioGallery(query?: string, title?: string) {
		const combined = `${query || ''} ${title || ''}`.toLowerCase();
		for (const entry of PORTFOLIO_VISUAL_GALLERIES) {
			if (entry.keywords.some((k) => combined.includes(k))) {
				return entry;
			}
		}
		return null;
	}

	async function fetchWebVisuals(query: string): Promise<VisualImage[]> {
		const cacheKey = query.trim().toLowerCase();
		if (webVisualCache.has(cacheKey)) {
			return webVisualCache.get(cacheKey)!;
		}

		const wikiPromise = (async () => {
			try {
				const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
					query
				)}&gsrlimit=5&prop=pageimages|extracts|info&inprop=url&exintro=1&explaintext=1&exchars=150&piprop=thumbnail|original&pithumbsize=900&format=json&origin=*`;
				const res = await fetch(wikiUrl);
				if (!res.ok) return [] as VisualImage[];
				const data: any = await res.json();
				const pages: any[] = Object.values(data?.query?.pages || {});
				const items: VisualImage[] = [];
				for (const page of pages) {
					const imgUrl = page?.thumbnail?.source || page?.original?.source;
					if (imgUrl && !imgUrl.endsWith('.svg') && !imgUrl.includes('Commons-logo')) {
						items.push({
							url: imgUrl,
							title: page.title || query,
							caption: page.extract || '',
							sourceUrl:
								page.fullurl ||
								`https://en.wikipedia.org/wiki/${encodeURIComponent(page.title || query)}`,
							sourceName: 'Wikipedia Web Search'
						});
					}
				}
				return items;
			} catch {
				return [] as VisualImage[];
			}
		})();

		const openversePromise = (async () => {
			try {
				const ovUrl = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=6`;
				const res = await fetch(ovUrl);
				if (!res.ok) return [] as VisualImage[];
				const data: any = await res.json();
				const list: any[] = Array.isArray(data?.results) ? data.results : [];
				return list
					.filter((item) => item?.thumbnail || item?.url)
					.map((item) => ({
						url: item.url || item.thumbnail,
						title: item.title || query,
						caption: item.creator ? `Photo by ${item.creator}` : '',
						sourceUrl: item.foreign_landing_url || item.url,
						sourceName: 'Web Image Search'
					})) as VisualImage[];
			} catch {
				return [] as VisualImage[];
			}
		})();

		const commonsPromise = (async () => {
			try {
				const commonsUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
					query
				)}&gsrnamespace=6&gsrlimit=4&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=900&format=json&origin=*`;
				const res = await fetch(commonsUrl);
				if (!res.ok) return [] as VisualImage[];
				const data: any = await res.json();
				const pages: any[] = Object.values(data?.query?.pages || {});
				const items: VisualImage[] = [];
				for (const page of pages) {
					const info = page?.imageinfo?.[0];
					const imgUrl = info?.thumburl || info?.url;
					if (imgUrl && /\.(jpg|jpeg|png|webp)$/i.test(imgUrl)) {
						const cleanTitle = (page.title || query)
							.replace(/^File:/i, '')
							.replace(/\.[^.]+$/, '');
						items.push({
							url: imgUrl,
							title: cleanTitle,
							caption:
								info?.extmetadata?.ImageDescription?.value
									?.replace(/<[^>]+>/g, '')
									?.slice(0, 140) || '',
							sourceUrl: info?.descriptionurl || 'https://commons.wikimedia.org',
							sourceName: 'Wikimedia Web Search'
						});
					}
				}
				return items;
			} catch {
				return [] as VisualImage[];
			}
		})();

		const [wikiItems, ovItems, commonsItems] = await Promise.all([
			wikiPromise,
			openversePromise,
			commonsPromise
		]);

		const deduped: VisualImage[] = [];
		const seenUrls = new Set<string>();
		for (const item of [...wikiItems, ...ovItems, ...commonsItems]) {
			if (item?.url && !seenUrls.has(item.url)) {
				seenUrls.add(item.url);
				deduped.push(item);
			}
		}

		const finalItems = deduped.slice(0, 4);
		webVisualCache.set(cacheKey, finalItems);
		return finalItems;
	}

	const overlayButton =
		'flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-opacity hover:bg-black/75 cursor-pointer sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100';

	interface Props {
		query: string;
		title?: string;
		caption?: string;
	}

	let { query, title = '', caption = '' }: Props = $props();

	const portfolioMatch = $derived(matchPortfolioGallery(query, title));
	let images = $state<VisualImage[]>([]);
	let loading = $state(true);
	let activeIdx = $state(0);
	let lightboxOpen = $state(false);

	$effect(() => {
		let cancelled = false;
		if (portfolioMatch) {
			images = portfolioMatch.images;
			loading = false;
			activeIdx = 0;
			return;
		}
		if (!query) {
			loading = false;
			return;
		}
		loading = true;
		fetchWebVisuals(query).then((fetched) => {
			if (cancelled) return;
			images = fetched;
			activeIdx = 0;
			loading = false;
		});
		return () => {
			cancelled = true;
		};
	});

	$effect(() => {
		if (!lightboxOpen) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') lightboxOpen = false;
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});

	const currentImg = $derived(images[activeIdx] || images[0]);
	const heading = $derived(title || currentImg?.title || query);
	const subtext = $derived(caption || currentImg?.caption || '');
	const showArrows = $derived(images.length > 1);

	function step(delta: number) {
		activeIdx = (activeIdx + delta + images.length) % images.length;
	}
</script>

{#if loading}
	<div
		class="my-3 w-full animate-pulse overflow-hidden rounded-2xl border border-(--border-light) bg-(--pixel2)"
	>
		<div class="aspect-[16/10] max-h-[320px] w-full bg-(--pixel)"></div>
		<div class="px-3.5 py-3">
			<div class="h-3 w-40 rounded bg-(--pixel)"></div>
		</div>
	</div>
{:else if currentImg}
	<figure
		in:fly={{ y: 6, duration: 200 }}
		class="my-3 w-full max-w-full overflow-hidden rounded-2xl border border-(--border-light) bg-(--pixel2)"
	>
		<div class="group relative aspect-[16/10] max-h-[320px] w-full overflow-hidden bg-(--pixel)">
			<img
				src={currentImg.url}
				alt={currentImg.title || title || query}
				loading="lazy"
				onclick={() => (lightboxOpen = true)}
				class="h-full w-full cursor-zoom-in object-cover"
			/>

			<div class="absolute right-2.5 top-2.5 flex gap-1.5">
				{#if currentImg.sourceUrl}
					<a
						href={currentImg.sourceUrl}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="Open image source"
						title="Open source"
						class={overlayButton}
					>
						<Icon name="FiExternalLink" size={14} />
					</a>
				{/if}
				<button
					type="button"
					onclick={() => (lightboxOpen = true)}
					aria-label="Expand image"
					title="Expand"
					class={overlayButton}
				>
					<Icon name="FiMaximize2" size={14} />
				</button>
			</div>

			{#if showArrows}
				<button
					type="button"
					onclick={() => step(-1)}
					aria-label="Previous image"
					class={`${overlayButton} absolute left-2.5 top-1/2 -translate-y-1/2`}
				>
					<Icon name="FiChevronLeft" size={16} />
				</button>
				<button
					type="button"
					onclick={() => step(1)}
					aria-label="Next image"
					class={`${overlayButton} absolute right-2.5 top-1/2 -translate-y-1/2`}
				>
					<Icon name="FiChevronRight" size={16} />
				</button>
				<div class="absolute inset-x-0 bottom-2.5 flex justify-center gap-1.5">
					{#each images as img, i (img.url)}
						<button
							type="button"
							onclick={() => (activeIdx = i)}
							aria-label={`Show image ${i + 1}`}
							class={`h-1.5 rounded-full transition-all cursor-pointer ${
								i === activeIdx ? 'w-4 bg-white' : 'w-1.5 bg-white/55 hover:bg-white/80'
							}`}
						></button>
					{/each}
				</div>
			{/if}
		</div>

		{#if heading || subtext}
			<figcaption class="px-3.5 py-2.5">
				{#if heading}
					<p class="truncate text-sm font-medium text-(--text-light)">{heading}</p>
				{/if}
				{#if subtext}
					<p class="mt-0.5 line-clamp-1 text-xs text-(--text-gray)">{subtext}</p>
				{/if}
			</figcaption>
		{/if}
	</figure>
{/if}

{#if lightboxOpen && currentImg}
	<div
		use:portal
		transition:fade={{ duration: 150 }}
		onclick={() => (lightboxOpen = false)}
		role="dialog"
		aria-modal="true"
		aria-label={heading || 'Image preview'}
		class="fixed inset-0 z-70 flex cursor-zoom-out items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
	>
		<button
			type="button"
			onclick={() => (lightboxOpen = false)}
			aria-label="Close preview"
			class="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
		>
			<Icon name="FiX" size={18} />
		</button>
		<div
			onclick={(e) => e.stopPropagation()}
			class="flex max-h-full max-w-4xl cursor-default flex-col items-center gap-3"
		>
			<img
				src={currentImg.url}
				alt={currentImg.title || title || query}
				class="max-h-[78vh] w-auto max-w-full rounded-xl object-contain"
			/>
			{#if heading}
				<p class="max-w-full truncate text-sm text-white/80">{heading}</p>
			{/if}
		</div>
	</div>
{/if}
