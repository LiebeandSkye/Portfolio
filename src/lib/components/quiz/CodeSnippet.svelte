<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';

	interface Props {
		code: string;
		language?: string;
	}

	let { code, language = 'javascript' }: Props = $props();

	let copied = $state(false);

	function handleCopy() {
		if (!code) return;
		navigator.clipboard?.writeText(code).then(() => {
			copied = true;
			setTimeout(() => (copied = false), 2000);
		});
	}

	const lines = $derived(code ? code.split('\n') : []);
	const lineCount = $derived(lines.length || 1);

	const TOKEN_RE =
		/(".*?"|'.*?'|`.*?`|\b(?:const|let|var|function|return|if|else|elif|for|while|import|export|from|default|class|extends|implements|new|this|super|typeof|instanceof|async|await|try|catch|finally|throw|throws|switch|case|break|continue|interface|type|enum|public|private|protected|static|final|abstract|synchronized|volatile|void|int|double|float|long|short|byte|char|boolean|def|self|lambda|with|as|yield|pass|raise|except|in|is|not|and|or|readonly|keyof|never|any|unknown|SELECT|FROM|WHERE|JOIN|INNER|LEFT|RIGHT|FULL|OUTER|GROUP|BY|ORDER|HAVING|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|ALTER|DROP|LIMIT|OFFSET|UNION|ON|DISTINCT|CASE|WHEN|THEN|END)\b|\b(?:true|false|null|undefined|None|True|False|NULL)\b|\b\d+(?:\.\d+)?\b|\b(?:console|Promise|setTimeout|setInterval|clearTimeout|clearInterval|Math|Object|Array|JSON|String|Number|Boolean|Map|Set|WeakMap|WeakSet|Symbol|BigInt|process|window|document|System|out|println|print|len|range|enumerate|zip|List|ArrayList|LinkedList|HashMap|HashSet|Optional|Stream|CompletableFuture|Thread|React|useState|useEffect|useRef|useMemo|useCallback|useContext|useReducer|useActionState|useOptimistic|useId|NextResponse|NextRequest|COUNT|SUM|AVG|MIN|MAX|ROW_NUMBER|PARTITION|OVER|COALESCE)\b|[{}()[\].,;:+\-*/%=<>!&|^~?])/g;
	const KW_RE =
		/^(const|let|var|function|return|if|else|elif|for|while|import|export|from|default|class|extends|implements|new|this|super|typeof|instanceof|async|await|try|catch|finally|throw|throws|switch|case|break|continue|interface|type|enum|public|private|protected|static|final|abstract|synchronized|volatile|void|int|double|float|long|short|byte|char|boolean|def|self|lambda|with|as|yield|pass|raise|except|in|is|not|and|or|readonly|keyof|never|any|unknown|SELECT|FROM|WHERE|JOIN|INNER|LEFT|RIGHT|FULL|OUTER|GROUP|BY|ORDER|HAVING|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|ALTER|DROP|LIMIT|OFFSET|UNION|ON|DISTINCT|CASE|WHEN|THEN|END)$/;
	const BUILTIN_RE =
		/^(console|Promise|setTimeout|setInterval|clearTimeout|clearInterval|Math|Object|Array|JSON|String|Number|Boolean|Map|Set|WeakMap|WeakSet|Symbol|BigInt|process|window|document|System|out|println|print|len|range|enumerate|zip|List|ArrayList|LinkedList|HashMap|HashSet|Optional|Stream|CompletableFuture|Thread|React|useState|useEffect|useRef|useMemo|useCallback|useContext|useReducer|useActionState|useOptimistic|useId|NextResponse|NextRequest|COUNT|SUM|AVG|MIN|MAX|ROW_NUMBER|PARTITION|OVER|COALESCE)$/;

	function tokenClass(token: string): string {
		if (/^(".*?"|'.*?'|`.*?`)$/.test(token)) return 'text-[#0a3069] dark:text-[#a5d6ff]';
		if (KW_RE.test(token)) return 'text-[#cf222e] dark:text-[#ff7b72] font-semibold';
		if (BUILTIN_RE.test(token)) return 'text-[#953800] dark:text-[#ffa657] font-medium';
		if (/^(true|false|null|undefined|None|True|False|NULL)$/.test(token))
			return 'text-[#0550ae] dark:text-[#79c0ff] font-medium';
		if (/^\d+(\.\d+)?$/.test(token)) return 'text-[#116329] dark:text-[#7ee787]';
		if (/^[{}()[\].,;:+\-*/%=<>!&|^~?]$/.test(token))
			return 'text-[#24292f] dark:text-[#c9d1d9] opacity-80';
		return 'text-[#24292f] dark:text-[#e6edf3]';
	}
</script>

<div class="my-3 rounded-lg border border-(--border-light) bg-[#f6f8fa] dark:bg-[#0d1117] overflow-hidden shadow-xs">
	<div
		class="flex items-center justify-between px-3.5 py-1.5 bg-[#eaeef2] dark:bg-[#161b22] border-b border-(--border-light) text-[11px] text-(--text-gray)"
	>
		<div class="flex items-center gap-2 font-mono uppercase tracking-wider font-semibold whitespace-nowrap shrink-0">
			<span class="w-2.5 h-2.5 rounded-full bg-red-500/80 inline-block shrink-0"></span>
			<span class="w-2.5 h-2.5 rounded-full bg-yellow-500/80 inline-block shrink-0"></span>
			<span class="w-2.5 h-2.5 rounded-full bg-green-500/80 inline-block shrink-0"></span>
			<span class="ml-1 text-(--text-light) opacity-80 whitespace-nowrap">{language}</span>
		</div>

		<button
			type="button"
			onclick={handleCopy}
			class="flex items-center gap-1 text-[11px] text-(--text-gray) hover:text-(--text-light) transition-colors cursor-pointer px-1.5 py-0.5 rounded hover:bg-(--pixel-hover) whitespace-nowrap shrink-0"
			title="Copy code"
		>
			{#if copied}
				<Icon name="FaCheck" size={11} class="text-(--sucess) shrink-0" />
				<span class="text-(--sucess) font-medium">Copied</span>
			{:else}
				<Icon name="FaCopy" size={11} class="shrink-0" />
				<span>Copy</span>
			{/if}
		</button>
	</div>

	<div class="flex text-xs sm:text-sm font-mono overflow-x-auto p-3 leading-relaxed">
		<div
			class="select-none pr-3.5 text-right text-(--text-gray)/50 border-r border-(--border-light)/40 font-mono text-xs shrink-0 flex flex-col"
		>
			{#each Array.from({ length: lineCount }) as _, i}
				<span class="leading-relaxed">{i + 1}</span>
			{/each}
		</div>

		<pre class="pl-3.5 flex-1 m-0 overflow-visible font-mono"><code>{#each lines as line}{#if /^\s*(\/\/|#|\/\*|--|<!--)/.test(line)}<span class="block text-[#6e7781] dark:text-[#8b949e] italic">{line}</span>{:else}<span class="block">{#each line.split(TOKEN_RE) as token}{#if token}<span class={tokenClass(token)}>{token}</span>{/if}{/each}</span>{/if}{/each}</code></pre>
	</div>
</div>
