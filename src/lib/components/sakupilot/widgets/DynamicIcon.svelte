<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import type { IconName } from '$lib/icons/iconData';

	const ICON_MAP: Record<string, IconName> = {
		cpu: 'FiCpu',
		zap: 'FiZap',
		fast: 'FiZap',
		speed: 'FiZap',
		code: 'FiCode',
		globe: 'FiGlobe',
		web: 'FiGlobe',
		database: 'FiDatabase',
		db: 'FiDatabase',
		shield: 'FiShield',
		security: 'FiShield',
		privacy: 'FiShield',
		terminal: 'FiTerminal',
		layers: 'FiLayers',
		stack: 'FiLayers',
		check: 'FiCheck',
		play: 'FiPlay',
		mobile: 'FiSmartphone',
		android: 'FiSmartphone',
		smartphone: 'FiSmartphone',
		server: 'FiServer',
		book: 'FiBookOpen',
		music: 'FiMusic',
		audio: 'FiMusic',
		cart: 'FiShoppingCart',
		store: 'FiShoppingCart',
		map: 'FiMapPin',
		award: 'FiAward',
		sparkles: 'HiOutlineSparkles',
		ai: 'HiOutlineSparkles',
		rocket: 'HiOutlineRocketLaunch',
		game: 'HiOutlinePuzzlePiece',
		package: 'FiPackage',
		clock: 'FiClock',
		time: 'FiClock',
		activity: 'FiActivity',
		star: 'FiStar',
		idea: 'HiOutlineLightBulb',
		bulb: 'HiOutlineLightBulb',
		trophy: 'HiOutlineTrophy',
		user: 'FiUser',
		person: 'FiUser',
		users: 'FiUsers',
		team: 'FiUsers',
		mail: 'FiMail',
		email: 'FiMail',
		link: 'FiLink',
		image: 'FiImage',
		photo: 'FiImage',
		camera: 'FiCamera',
		heart: 'FiHeart',
		bell: 'FiBell',
		calendar: 'FiCalendar',
		search: 'FiSearch',
		settings: 'FiSettings',
		tool: 'FiTool',
		tools: 'FiTool',
		flag: 'FiFlag',
		target: 'FiTarget',
		goal: 'FiTarget',
		compass: 'FiCompass',
		home: 'FiHome',
		folder: 'FiFolder',
		file: 'FiFile',
		github: 'FiGithub',
		git: 'FiGitBranch',
		branch: 'FiGitBranch',
		download: 'FiDownload',
		upload: 'FiUpload',
		lock: 'FiLock',
		key: 'FiKey',
		wifi: 'FiWifi',
		cloud: 'FiCloud',
		film: 'FiFilm',
		movie: 'FiFilm',
		tv: 'FiTv',
		bookmark: 'FiBookmark',
		chat: 'FiMessageCircle',
		message: 'FiMessageCircle',
		edit: 'FiEdit3',
		design: 'FiEdit3',
		trend: 'FiTrendingUp',
		growth: 'FiTrendingUp',
		sun: 'FiSun',
		moon: 'FiMoon',
		layout: 'FiLayout',
		grid: 'FiGrid',
		list: 'FiList',
		box: 'FiBox'
	};

	interface Props {
		name?: string;
		class?: string;
		size?: number | string;
	}

	let { name = 'sparkles', class: className = 'w-4 h-4', size }: Props = $props();

	const iconName = $derived(
		ICON_MAP[String(name || 'sparkles').toLowerCase().trim()] || 'HiOutlineSparkles'
	);
</script>

<Icon name={iconName} class={className} {size} />
