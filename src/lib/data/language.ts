export interface LanguageOption {
	code: 'en' | 'jp';
	name: string;
	flag: string;
}

const languages: LanguageOption[] = [
	{ code: 'en', name: 'English', flag: 'GB' },
	{ code: 'jp', name: '日本語', flag: 'JP' }
];

export default languages;
