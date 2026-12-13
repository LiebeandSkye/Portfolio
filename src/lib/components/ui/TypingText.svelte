<script lang="ts">
	interface Props {
		text: string;
		speed?: number;
		onDone?: () => void;
		onUpdate?: () => void;
	}

	let { text, speed = 15, onDone, onUpdate }: Props = $props();

	let displayed = $state('');

	$effect(() => {
		const target = text;
		const tickMs = speed;
		displayed = '';
		let i = 0;

		const interval = setInterval(() => {
			displayed = target.slice(0, i + 1);
			onUpdate?.();

			i++;
			if (i >= target.length) {
				clearInterval(interval);
				onDone?.();
			}
		}, tickMs);

		return () => clearInterval(interval);
	});
</script>

{displayed}<span class="animate-pulse">|</span>
