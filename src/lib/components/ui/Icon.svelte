<script lang="ts">
	import { ICON_DATA, type IconName, type IconTreeNode } from '$lib/icons/iconData';

	interface Props {
		name: IconName;
		size?: number | string;
		color?: string;
		class?: string;
	}

	let { name, size = '1em', color, class: className = '' }: Props = $props();

	const KEBAB_ATTRS: Record<string, string> = {
		strokeWidth: 'stroke-width',
		strokeLinecap: 'stroke-linecap',
		strokeLinejoin: 'stroke-linejoin',
		strokeMiterlimit: 'stroke-miterlimit',
		strokeDasharray: 'stroke-dasharray',
		strokeDashoffset: 'stroke-dashoffset',
		strokeOpacity: 'stroke-opacity',
		fillRule: 'fill-rule',
		clipRule: 'clip-rule',
		fillOpacity: 'fill-opacity',
		clipPath: 'clip-path'
	};

	function toSvgAttrs(attr: Record<string, string> = {}): Record<string, string> {
		const out: Record<string, string> = {};
		for (const [key, value] of Object.entries(attr)) {
			if (key === 'xmlns') continue;
			out[KEBAB_ATTRS[key] || key] = value;
		}
		return out;
	}

	function renderChildren(nodes?: readonly IconTreeNode[]): string {
		if (!nodes || nodes.length === 0) return '';
		return nodes
			.map((node) => {
				const attrs = Object.entries(toSvgAttrs(node.attr))
					.map(([k, v]) => `${k}="${String(v).replace(/"/g, '&quot;')}"`)
					.join(' ');
				const inner = renderChildren(node.child);
				return inner ? `<${node.tag} ${attrs}>${inner}</${node.tag}>` : `<${node.tag} ${attrs} />`;
			})
			.join('');
	}

	const tree = $derived(ICON_DATA[name]);
	const svgAttrs = $derived(toSvgAttrs(tree?.attr));
	const innerHtml = $derived(renderChildren(tree?.child));
</script>

{#if tree}
	<svg
		stroke="currentColor"
		fill="currentColor"
		stroke-width="0"
		{...svgAttrs}
		width={size}
		height={size}
		style:color={color}
		class={className}
		aria-hidden="true"
		xmlns="http://www.w3.org/2000/svg"
	>
		{@html innerHtml}
	</svg>
{/if}
