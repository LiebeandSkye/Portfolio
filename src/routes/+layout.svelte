<script lang="ts">
	import '../app.css';
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { fly } from 'svelte/transition';
	import { flip } from 'svelte/animate';
	import Header from '$lib/components/header/Header.svelte';
	import Links from '$lib/components/subheader/Links.svelte';
	import Footer from '$lib/components/footer/Footer.svelte';
	import Toast from '$lib/components/ui/Toast.svelte';
	import SakuPilot from '$lib/components/sakupilot/SakuPilot.svelte';
	import { notificationStore } from '$lib/stores/notification.svelte';
	import { sakuPilotStore } from '$lib/stores/sakupilot.svelte';
	import { getRouteMetadata, getStructuredData } from '$lib/seo/siteMetadata';

	interface Props {
		children: Snippet;
	}

	let { children }: Props = $props();

	const pathname = $derived(page.url.pathname);
	const isImmersiveChat = $derived(pathname.includes('/sakupilot'));
	const isAboutWebsite = $derived(pathname.includes('/about-website'));
	const isViewportPage = $derived(isImmersiveChat || isAboutWebsite);

	const metadata = $derived(getRouteMetadata(pathname));
	const structuredDataJson = $derived(JSON.stringify(getStructuredData(pathname)));
</script>

<svelte:head>
	<title>{metadata.title}</title>
	<meta name="description" content={metadata.description} />
	<meta name="keywords" content={metadata.keywords.join(', ')} />
	<meta name="robots" content={metadata.robots} />
	<link rel="canonical" href={metadata.canonical} />
	<meta property="og:type" content={metadata.ogType} />
	<meta property="og:url" content={metadata.canonical} />
	<meta property="og:title" content={metadata.title} />
	<meta property="og:description" content={metadata.description} />
	<meta name="twitter:title" content={metadata.title} />
	<meta name="twitter:description" content={metadata.description} />
	{@html `<script type="application/ld+json" data-seo-jsonld="route">${structuredDataJson}</script>`}
</svelte:head>

<div class={isViewportPage ? 'h-[100dvh] w-full flex flex-col overflow-hidden bg-(--light)' : ''}>
	<Header />
	{#if !isImmersiveChat}
		<Links />
	{/if}
	<main class={isViewportPage ? 'flex-1 min-h-0 w-full' : 'p-6'}>
		{@render children()}
	</main>
	{#if !isViewportPage}
		<Footer />
	{/if}

	{#if sakuPilotStore.hasMounted}
		<SakuPilot isOpen={sakuPilotStore.isOpen} onClose={sakuPilotStore.closeChat} />
	{/if}

	<!-- Global Notifications -->
	<div class="fixed top-5 right-5 z-[100] flex flex-col gap-3 pointer-events-none">
		{#each notificationStore.notifications as notif (notif.id)}
			<div
				animate:flip={{ duration: 200 }}
				in:fly={{ x: 40, duration: 200 }}
				out:fly={{ x: 20, duration: 180 }}
				class="pointer-events-auto"
			>
				<Toast
					message={notif.message}
					type={notif.type}
					duration={notif.duration}
					onClose={() => notificationStore.removeNotification(notif.id)}
				/>
			</div>
		{/each}
	</div>
</div>
