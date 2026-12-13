declare global {
	namespace App {
		interface Platform {
			env?: {
				GROQ_API_KEY?: string;
				VITE_GROQ_API_KEY?: string;
				GEMINI_API_KEY?: string;
				VITE_GEMINI_API_KEY?: string;
				TELEGRAM_BOT_TOKEN?: string;
				TELEGRAM_CHAT_ID?: string;
				ASSETS?: Fetcher;
			};
		}
	}
}

export {};
