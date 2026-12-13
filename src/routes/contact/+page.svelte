<script lang="ts">
	import MainLayout from '$lib/components/MainLayout.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { languageStore } from '$lib/stores/language.svelte';

	const INITIAL_FORM = { name: '', email: '', tel: '', message: '' };

	let form = $state({ ...INITIAL_FORM });
	let errors = $state<Record<string, string>>({});
	let status = $state<'idle' | 'loading' | 'success' | 'error'>('idle');
	let serverError = $state('');
	let deliveryInfo = $state<{ email?: string; telegram?: string } | null>(null);

	function handleInput(field: keyof typeof INITIAL_FORM, val: string) {
		form = { ...form, [field]: val };
		if (errors[field]) {
			errors = { ...errors, [field]: '' };
		}
		if (status === 'success' || status === 'error') {
			status = 'idle';
			serverError = '';
			deliveryInfo = null;
		}
	}

	function validate() {
		const next: Record<string, string> = {};
		if (!form.name.trim()) next.name = 'Name is required.';
		if (!form.email.trim()) next.email = 'Email is required.';
		else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email.';
		if (!form.message.trim()) next.message = 'Message is required.';
		return next;
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();

		const validationErrors = validate();
		if (Object.keys(validationErrors).length > 0) {
			errors = validationErrors;
			return;
		}

		status = 'loading';
		serverError = '';
		deliveryInfo = null;

		try {
			const res = await fetch('/api/contact', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(form)
			});

			const data: any = await res.json();

			if (!res.ok || !data.success) {
				throw new Error(data.error || 'Something went wrong.');
			}

			status = 'success';
			deliveryInfo = data.delivery || null;
			form = { ...INITIAL_FORM };
		} catch (err: any) {
			status = 'error';
			if (err?.message === 'Failed to fetch') {
				serverError = 'Could not reach the server. Please try again.';
			} else {
				serverError = err?.message || 'Failed to send. Please try again.';
			}
		}
	}

	const inputBase =
		'pl-3 pr-8 py-2 border rounded-md bg-transparent text-(--text-light) outline-none transition-colors focus:border-blue-500';
</script>

<MainLayout>
	<div class="border border-(--border-light) w-full py-4 px-4 sm:px-6 flex flex-col">
		<p class="text-xs">
			Kry-Rithisak<span class="text-(--text-gray)"> / </span>Contact<span class="text-(--text-gray)">.svelte</span>
		</p>

		{#if status === 'success'}
			<div
				class="mt-6 flex items-start gap-3 rounded-md border border-green-500/40 bg-green-500/10 px-4 py-4 text-sm text-green-300"
			>
				<Icon name="FaCheckCircle" class="mt-0.5 shrink-0 text-green-400" size={18} />
				<div class="min-w-0">
					<p class="font-semibold text-green-300">Message delivered</p>
					<p class="mt-1 text-green-200/90">
						Your message reached me. I will get back to you soon.
					</p>
					{#if deliveryInfo?.email === 'pending'}
						<p class="mt-2 text-xs text-green-200/70">
							email delivery still pending but sent to telegram already. No worries though, I will still get back to you.
						</p>
					{/if}
					{#if deliveryInfo?.telegram === 'failed' && deliveryInfo?.email === 'sent'}
						<p class="mt-2 text-xs text-green-200/70">
							email sent but telegram probably delivery failed. No worries though, I will still get back to you.
						</p>
					{/if}
				</div>
			</div>
		{/if}

		{#if status === 'error' && serverError}
			<div
				class="mt-6 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-md text-red-400 text-sm"
			>
				{serverError}
			</div>
		{/if}

		<form class="flex flex-col gap-8 my-8" onsubmit={handleSubmit} novalidate>
			<div class="flex flex-col gap-1.5">
				<label for="contact-name">
					{languageStore.t('contact')?.name}<span class="text-red-500"> *</span>
				</label>
				<input
					id="contact-name"
					type="text"
					name="name"
					value={form.name}
					oninput={(e) => handleInput('name', e.currentTarget.value)}
					class={`${inputBase} ${errors.name ? 'border-red-500' : 'border-(--border-light)'}`}
				/>
				{#if errors.name}
					<p class="text-xs text-red-400">{errors.name}</p>
				{/if}
			</div>

			<div class="flex flex-col gap-1.5">
				<label for="contact-email">
					{languageStore.t('contact')?.email}<span class="text-red-500"> *</span>
				</label>
				<input
					id="contact-email"
					type="email"
					name="email"
					value={form.email}
					oninput={(e) => handleInput('email', e.currentTarget.value)}
					class={`${inputBase} ${errors.email ? 'border-red-500' : 'border-(--border-light)'}`}
				/>
				{#if errors.email}
					<p class="text-xs text-red-400">{errors.email}</p>
				{/if}
			</div>

			<div class="flex flex-col gap-1.5">
				<label for="contact-tel">
					{languageStore.t('contact')?.tel}<span class="text-xs text-(--text-gray) ml-1.5">
						{languageStore.t('contact')?.optional}
					</span>
				</label>
				<input
					id="contact-tel"
					type="tel"
					name="tel"
					value={form.tel}
					oninput={(e) => handleInput('tel', e.currentTarget.value)}
					class={`${inputBase} border-(--border-light)`}
				/>
			</div>

			<div class="flex flex-col gap-1.5">
				<label for="contact-message">
					{languageStore.t('contact')?.message}<span class="text-red-500"> *</span>
				</label>
				<textarea
					id="contact-message"
					name="message"
					value={form.message}
					oninput={(e) => handleInput('message', e.currentTarget.value)}
					class={`${inputBase} h-28 resize-none ${errors.message ? 'border-red-500' : 'border-(--border-light)'}`}
				></textarea>
				{#if errors.message}
					<p class="text-xs text-red-400">{errors.message}</p>
				{/if}
			</div>

			<button
				type="submit"
				disabled={status === 'loading'}
				class="w-36 bg-(--sucess) text-white font-semibold py-2 px-4 rounded-md hover:bg-(--sucess-hover) transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
			>
				{status === 'loading' ? 'Sending...' : languageStore.t('contact')?.submit}
			</button>

			<div class="flex gap-4 text-(--text-gray) items-center">
				<Icon name="FaLongArrowAltLeft" size={24} />
				<p class="text-(--text-light)">{languageStore.t('contact')?.tip}</p>
			</div>
		</form>
	</div>
</MainLayout>
