const QUOTE_EDGES = /^["'“”‘’]+|["'“”‘’]+$/g;

export function stripQuotes(value: unknown): string {
	return String(value ?? '')
		.trim()
		.replace(QUOTE_EDGES, '')
		.trim();
}

export function splitSegments(payload: string): string[] {
	if (typeof payload !== 'string') return [];

	const segments: string[] = [];
	let current = '';
	let inQuote = false;

	for (const ch of payload) {
		if (ch === '"' || ch === '“' || ch === '”') inQuote = !inQuote;
		if (ch === '|' && !inQuote) {
			segments.push(current);
			current = '';
			continue;
		}
		current += ch;
	}
	segments.push(current);

	const cleaned = inQuote ? payload.split('|') : segments;
	return cleaned.map((s) => s.trim()).filter(Boolean);
}

export function parseKeyValuePairs(payloadStr: string): Record<string, string> {
	const result: Record<string, string> = {};
	if (!payloadStr || typeof payloadStr !== 'string') return result;

	const kvRegex = /(\w+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^|,\]]+))/g;
	let match: RegExpExecArray | null;
	while ((match = kvRegex.exec(payloadStr)) !== null) {
		const key = match[1].trim().toLowerCase();
		const val = (match[2] ?? match[3] ?? match[4] ?? '').trim();
		result[key] = val;
	}
	return result;
}

export function splitLabelDesc(
	rawOpt: string
): { label: string; description: string; raw: string } | null {
	const cleaned = stripQuotes(rawOpt);
	if (!cleaned) return null;

	const dashMatch = /^(.+?)\s+(?:—|–|-)\s+(.+)$/.exec(cleaned);
	if (dashMatch) {
		return {
			label: dashMatch[1].trim(),
			description: dashMatch[2].trim(),
			raw: cleaned
		};
	}
	return { label: cleaned, description: '', raw: cleaned };
}

function splitList(raw: unknown, limit: number): string[] {
	return String(raw ?? '')
		.split(';')
		.map(stripQuotes)
		.filter(Boolean)
		.slice(0, limit);
}

function readSegments(payload: string, metaKeys = ['title']) {
	const meta: Record<string, string> = {};
	const items: string[] = [];
	for (const seg of splitSegments(payload)) {
		const m = /^(\w+)\s*=\s*([\s\S]+)$/.exec(seg);
		if (m && metaKeys.includes(m[1].toLowerCase())) {
			meta[m[1].toLowerCase()] = stripQuotes(m[2]);
		} else {
			items.push(seg);
		}
	}
	return { meta, items };
}

function toNumber(raw: unknown): number | null {
	const cleaned = String(raw ?? '')
		.replace(/,/g, '')
		.match(/-?\d+(?:\.\d+)?/);
	if (!cleaned) return null;
	const n = Number.parseFloat(cleaned[0]);
	return Number.isFinite(n) ? n : null;
}

function parseLabelNumber(raw: string) {
	const text = stripQuotes(raw);
	const m = /^(.+?)\s*(?::|—|–)\s*(-?[\d.,]+\s*(?:\/\s*[\d.,]+)?)\s*[%a-zA-Z]*$/.exec(text);
	if (!m) return null;
	const value = toNumber(m[2]);
	if (value === null) return null;
	return { label: m[1].trim(), value, ratio: m[2].includes('/') ? m[2] : null };
}

export function parseStepsPayload(raw: string) {
	const { meta, items } = readSegments(raw);
	const steps = items
		.map(splitLabelDesc)
		.filter((x): x is NonNullable<typeof x> => Boolean(x))
		.slice(0, 8);
	if (steps.length < 2) return null;
	return { title: meta.title || '', steps };
}

export function parseChecklistPayload(raw: string) {
	const { meta, items } = readSegments(raw);
	const list = items
		.map((item) => {
			const text = stripQuotes(item);
			const done = /^(?:✓|✔|\+)\s*/.test(text);
			return { label: text.replace(/^(?:✓|✔|\+)\s*/, '').trim(), done };
		})
		.filter((i) => i.label)
		.slice(0, 10);
	if (list.length === 0) return null;
	return { title: meta.title || '', items: list };
}

const CALLOUT_TYPES: Record<string, string> = {
	tip: 'tip',
	idea: 'tip',
	info: 'info',
	note: 'info',
	warning: 'warning',
	warn: 'warning',
	caution: 'warning',
	success: 'success',
	done: 'success',
	danger: 'danger',
	error: 'danger'
};

export function parseCalloutPayload(raw: string) {
	const kv = parseKeyValuePairs(raw);
	const text = kv.text || kv.body || kv.message || '';
	if (!text) return null;
	return {
		variant: CALLOUT_TYPES[(kv.type || kv.kind || 'info').toLowerCase()] || 'info',
		title: kv.title || '',
		text
	};
}

export function parseComparePayload(raw: string) {
	const { meta, items } = readSegments(raw, ['title', 'columns', 'cols']);
	const columns = splitList(meta.columns || meta.cols, 4);

	const rows = items
		.map((item) => {
			const text = stripQuotes(item.replace(/^row\s*=\s*/i, ''));
			const colon = text.indexOf(':');
			if (colon < 1) return null;
			const label = text.slice(0, colon).trim();
			const cells = splitList(text.slice(colon + 1), 4);
			return label && cells.length > 0 ? { label, cells } : null;
		})
		.filter((x): x is NonNullable<typeof x> => Boolean(x))
		.slice(0, 8);

	if (columns.length < 2 || rows.length === 0) return null;
	return {
		title: meta.title || '',
		columns,
		rows: rows.map((r) => ({
			label: r.label,
			cells: columns.map((_, i) => r.cells[i] ?? '–')
		}))
	};
}

export function parseProsConsPayload(raw: string) {
	const kv = parseKeyValuePairs(raw);
	const pros = splitList(kv.pros || kv.pro, 6);
	const cons = splitList(kv.cons || kv.con, 6);
	if (pros.length + cons.length === 0) return null;
	return { title: kv.title || '', pros, cons };
}

export function parseTabsPayload(raw: string) {
	const { meta, items } = readSegments(raw);
	const tabs = items
		.map((item) => {
			const m = /^(?:tab\s*=\s*)?(?:"([^"]+)"|“([^”]+)”|'([^']+)'|([^:"]+?))\s*:\s*([\s\S]+)$/.exec(
				item
			);
			if (!m) return null;
			const label = (m[1] || m[2] || m[3] || m[4] || '').trim();
			const content = stripQuotes(m[5]);
			return label && content ? { label, content } : null;
		})
		.filter((x): x is NonNullable<typeof x> => Boolean(x))
		.slice(0, 5);
	if (tabs.length < 2) return null;
	return { title: meta.title || '', tabs };
}

export function parseFaqPayload(raw: string) {
	const { meta, items } = readSegments(raw);
	const faqs = items
		.map(splitLabelDesc)
		.filter((i): i is NonNullable<typeof i> => Boolean(i && i.description))
		.map((i) => ({ question: i.label, answer: i.description }))
		.slice(0, 6);
	if (faqs.length === 0) return null;
	return { title: meta.title || '', items: faqs };
}

export function parseTimelinePayload(raw: string) {
	const { meta, items } = readSegments(raw);
	const events = items
		.map(splitLabelDesc)
		.filter((i): i is NonNullable<typeof i> => Boolean(i && i.description))
		.map((i) => ({ when: i.label, text: i.description }))
		.slice(0, 8);
	if (events.length < 2) return null;
	return { title: meta.title || '', events };
}

export function parseProgressPayload(raw: string) {
	const { meta, items } = readSegments(raw);
	const bars = items
		.map((item) => {
			const parsed = parseLabelNumber(item);
			if (!parsed) return null;
			let percent = parsed.value;
			if (parsed.ratio) {
				const [a, b] = parsed.ratio.split('/').map(toNumber);
				percent = a !== null && b ? (a / b) * 100 : 0;
			}
			return {
				label: parsed.label,
				percent: Math.max(0, Math.min(100, Math.round(percent)))
			};
		})
		.filter((x): x is NonNullable<typeof x> => Boolean(x))
		.slice(0, 8);
	if (bars.length === 0) return null;
	return { title: meta.title || '', bars };
}

const CHART_TYPES = new Set(['bar', 'donut', 'line']);

export function parseChartPayload(raw: string) {
	const { meta, items } = readSegments(raw, ['title', 'type', 'unit']);
	const points = items
		.map(parseLabelNumber)
		.filter((x): x is NonNullable<typeof x> => Boolean(x))
		.map((p) => ({ label: p.label, value: p.value }))
		.slice(0, 8);

	const type = CHART_TYPES.has((meta.type || '').toLowerCase())
		? meta.type.toLowerCase()
		: 'bar';
	const minPoints = type === 'line' ? 3 : 2;
	if (points.length < minPoints) return null;
	if (type === 'donut' && points.some((p) => p.value < 0)) return null;

	return { chartType: type, title: meta.title || '', unit: meta.unit || '', points };
}

export function parseCardsPayload(raw: string) {
	const segments = splitSegments(raw);
	let title = '';
	const cards: { label: string; text: string; icon: string; prompt: string }[] = [];

	for (const seg of segments) {
		const kv = parseKeyValuePairs(seg);
		if (kv.label) {
			cards.push({
				label: kv.label,
				text: kv.text || kv.description || '',
				icon: kv.icon || 'sparkles',
				prompt: kv.prompt || `Tell me about ${kv.label}`
			});
		} else if (kv.title && !title) {
			title = kv.title;
		}
	}

	const limited = cards.slice(0, 6);
	if (limited.length === 0) return null;
	return { title, cards: limited };
}

export function safeHttpUrl(rawUrl: string): URL | null {
	try {
		const url = new URL(String(rawUrl || '').trim());
		if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
		return url;
	} catch {
		return null;
	}
}

export function parseLinksPayload(raw: string) {
	const links: { label: string; url: string; domain: string }[] = [];
	let title = '';
	for (const seg of splitSegments(raw)) {
		const kv = parseKeyValuePairs(seg);
		if (kv.url) {
			const url = safeHttpUrl(kv.url);
			if (!url) continue;
			links.push({
				label: kv.label || url.hostname.replace(/^www\./, ''),
				url: url.href,
				domain: url.hostname.replace(/^www\./, '')
			});
		} else if (kv.title && !title) {
			title = kv.title;
		}
	}
	const limited = links.slice(0, 5);
	if (limited.length === 0) return null;
	return { title, links: limited };
}

export function parsePickPayload(raw: string) {
	const kv = parseKeyValuePairs(raw);
	const options = splitList(kv.options || kv.choices, 10);
	if (options.length < 2) return null;
	return {
		title: kv.title || 'Pick what fits',
		options,
		multi: /^(true|yes|1)$/i.test(kv.multi || kv.multiple || ''),
		buttonLabel: kv.button || kv.cta || 'Continue'
	};
}

export function parseAskPayload(raw: string) {
	const kv = parseKeyValuePairs(raw);
	if (!kv.title && !kv.placeholder) return null;
	return {
		title: kv.title || '',
		placeholder: kv.placeholder || 'Type your answer',
		buttonLabel: kv.button || kv.cta || 'Send'
	};
}

export function parseProjectPayload(raw: string) {
	const kv = parseKeyValuePairs(raw);
	const source = kv.ids || kv.id || String(raw || '').replace(/["']/g, '');
	const ids = [
		...new Set(
			String(source)
				.split(/[;,\s]+/)
				.map((s) => Number.parseInt(s, 10))
				.filter((n) => Number.isInteger(n) && n > 0)
		)
	].slice(0, 3);
	if (ids.length === 0) return null;
	return { ids };
}
