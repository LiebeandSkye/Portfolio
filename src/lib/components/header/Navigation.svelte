<script lang="ts">
	import Kry_Rithisak from '$lib/assets/Kry_Rithisak.optimized.jpg';
	import Burger from '$lib/components/ui/Burger.svelte';
</script>

<div class="flex items-center gap-2 ml-3 md:ml-0">
	<div class="w-9 h-9 rounded-full overflow-hidden">
		<img
			src={Kry_Rithisak}
			alt="Kry Rithisak"
			width="36"
			height="36"
			class="w-full h-full object-cover"
		/>
	</div>
	<Burger />
</div>
