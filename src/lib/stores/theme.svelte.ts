import { browser } from '$app/environment';

class ThemeStore {
	isDark = $state(false);

	constructor() {
		if (browser) {
			const saved = localStorage.getItem('theme');
			this.isDark =
				saved === 'dark' ||
				(!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
			this.applyTheme();
		}
	}

	private applyTheme() {
		if (!browser) return;
		requestAnimationFrame(() => {
			const root = window.document.documentElement;
			if (this.isDark) {
				root.classList.add('dark');
				localStorage.setItem('theme', 'dark');
			} else {
				root.classList.remove('dark');
				localStorage.setItem('theme', 'light');
			}
		});
	}

	toggleTheme = () => {
		this.isDark = !this.isDark;
		this.applyTheme();
	};
}

export const themeStore = new ThemeStore();
