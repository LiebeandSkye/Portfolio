import { json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import type { RequestHandler } from './$types';

interface ContactPayload {
	name?: string;
	email?: string;
	tel?: string;
	message?: string;
}

function normalizeContactSubmission(contact: ContactPayload = {}) {
	const normalize = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

	return {
		name: normalize(contact.name),
		email: normalize(contact.email),
		tel: normalize(contact.tel),
		message: normalize(contact.message)
	};
}

function buildPhoneLine(tel: string) {
	const phone = typeof tel === 'string' ? tel.trim() : '';
	return phone ? phone : null;
}

function escapeTelegramMarkdown(text: string) {
	return text.replace(/([_*\[\]()~`>#+\-=|{}.!\\])/g, '\\$1');
}

async function sendTelegramNotification(
	contact: { name: string; email: string; tel: string; message: string },
	token?: string,
	chatId?: string
) {
	if (!token || !chatId) {
		throw new Error('Telegram bot token or chat ID is missing from environment variables');
	}

	const phoneLine = buildPhoneLine(contact.tel);
	const safeName = escapeTelegramMarkdown(contact.name);
	const safeEmail = escapeTelegramMarkdown(contact.email);
	const safePhone = phoneLine ? escapeTelegramMarkdown(phoneLine) : null;
	const safeMessage = escapeTelegramMarkdown(contact.message);

	const text = [
		`📬 *New Contact Form Message*`,
		'',
		`👤 *Name:*    ${safeName}`,
		`📧 *Email:*   ${safeEmail}`,
		safePhone ? `📞 *Phone:*   ${safePhone}` : null,
		'',
		`💬 *Message:*`,
		`${safeMessage}`
	]
		.filter(Boolean)
		.join('\n');

	const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			chat_id: chatId,
			text,
			parse_mode: 'Markdown'
		})
	});

	if (!response.ok) {
		const err = await response.text();
		throw new Error(`Telegram API error: ${err}`);
	}
}

export const POST: RequestHandler = async ({ request, platform }) => {
	const body = (await request.json().catch(() => ({}))) as ContactPayload;
	const { name, email, tel, message } = normalizeContactSubmission(body);

	if (!name || !email || !message) {
		return json(
			{
				success: false,
				error: 'Name, email, and message are required.'
			},
			{ status: 400 }
		);
	}

	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	if (!emailRegex.test(email)) {
		return json(
			{
				success: false,
				error: 'Invalid email address.'
			},
			{ status: 400 }
		);
	}

	const token = platform?.env?.TELEGRAM_BOT_TOKEN ?? env.TELEGRAM_BOT_TOKEN;
	const chatId = platform?.env?.TELEGRAM_CHAT_ID ?? env.TELEGRAM_CHAT_ID;

	try {
		await sendTelegramNotification({ name, email, tel, message }, token, chatId);

		return json(
			{
				success: true,
				primaryChannel: 'telegram',
				delivery: {
					telegram: 'sent'
				}
			},
			{ status: 200 }
		);
	} catch (error: any) {
		return json(
			{
				success: false,
				error: error?.message || 'Failed to send your message. Please try again later.'
			},
			{ status: 500 }
		);
	}
};
