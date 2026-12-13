import { browser } from '$app/environment';
import languages, { type LanguageOption } from '$lib/data/language';
import translations from '$lib/data/translation';

class LanguageStore {
	currentLang = $state<LanguageOption>(languages[0]);

	constructor() {
		if (browser) {
			const saved = localStorage.getItem('app_lang');
			const found = languages.find((l) => l.code === saved);
			if (found) this.currentLang = found;
		}
	}

	changeLanguage = (langCode: string) => {
		if (this.currentLang.code === langCode) return;
		const next = languages.find((l) => l.code === langCode) || languages[0];
		this.currentLang = next;
		if (browser) {
			localStorage.setItem('app_lang', next.code);
		}
	};

	t = <T = any>(key: string): T => {
		const keys = key.split('.');
		let result: any = (translations as Record<string, any>)[this.currentLang.code] || translations.en;

		for (const k of keys) {
			result = result?.[k];
			if (!result) break;
		}
		if (!result) {
			result = translations.en;
			for (const k of keys) {
				result = result?.[k];
				if (!result) break;
			}
		}
		return (result || key) as T;
	};
}

export const languageStore = new LanguageStore();
