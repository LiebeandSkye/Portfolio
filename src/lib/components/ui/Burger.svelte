<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import Drawer from '$lib/components/ui/Drawer.svelte';

	let isOpen = $state(false);

	function toggleSidebar() {
		isOpen = !isOpen;
	}
</script>

<div class="relative flex items-center">
	<nav>
		<button
			onclick={toggleSidebar}
			class="text-xl hover:text-(--text-light) transition-colors text-(--text-gray) cursor-pointer"
			aria-label="Open Menu"
		>
			<Icon name="RiMenu2Fill" />
		</button>
	</nav>

	<Drawer {isOpen} {toggleSidebar} />
</div>
