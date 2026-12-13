<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import type { IconName } from '$lib/icons/iconData';

	const items: { label: string; icon: IconName; classes: string }[] = [
		{ label: 'HTML', icon: 'FaHtml5', classes: 'text-white bg-orange-600' },
		{ label: 'CSS', icon: 'FaCss3', classes: 'text-white bg-blue-600' },
		{ label: 'JavaScript', icon: 'FaJs', classes: 'text-black bg-yellow-500' },
		{ label: 'React', icon: 'FaReact', classes: 'text-black bg-blue-400' },
		{ label: 'Bootstrap', icon: 'FaBootstrap', classes: 'text-white bg-indigo-600' },
		{ label: 'Tailwind', icon: 'RiTailwindCssFill', classes: 'text-white bg-sky-600' },
		{ label: 'Git', icon: 'FaGitAlt', classes: 'text-white bg-orange-500' },
		{ label: 'GitHub', icon: 'FaGithub', classes: 'text-white bg-gray-900' },
		{ label: 'Python', icon: 'FaPython', classes: 'text-white bg-blue-600' },
		{ label: 'C++', icon: 'PiFileCppFill', classes: 'text-white bg-blue-800' },
		{ label: 'Java', icon: 'FaJava', classes: 'text-white bg-orange-700' },
		{ label: 'Vercel', icon: 'IoLogoVercel', classes: 'text-white bg-black' },
		{ label: 'NPM', icon: 'ImNpm', classes: 'text-white bg-red-500' },
		{ label: 'Capcut', icon: 'IoMdCut', classes: 'text-black bg-gray-300' },
		{ label: 'VSCode', icon: 'VscVscode', classes: 'text-white bg-blue-500' },
		{ label: 'Figma', icon: 'FaFigma', classes: 'text-white bg-orange-600' }
	];
</script>

<div>
	<div class="flex gap-3 flex-wrap py-4">
		{#each items as item}
			<div class={`flex items-center gap-1 py-1 px-2 rounded-sm ${item.classes}`}>
				<span class="flex items-center mr-2"><Icon name={item.icon} /></span>{item.label}
			</div>
		{/each}
	</div>
</div>
