export function cleanMarkdown(text: string): string {
	if (!text) return '';

	return text
		.replace(/([^\n])\n([^\n-•*])/g, '$1  \n$2')
		.replace(/([^\n])\n\n([^\n])/g, '$1\n\n\n$2')
		.replace(/```(\w+)?\n/g, '```$1\n\n')
		.replace(/\n{4,}/g, '\n\n\n')
		.trim();
}
