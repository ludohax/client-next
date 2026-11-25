export const siteOrigin = 'https://ludoroom.com';

// Each legal deep link opens a section of the same policy document.
export const policySections = ['tc', 'refunds', 'privacy', 'aml', 'about', 'contact'];

export const publicPages = {
	'/': {
		title: 'Ludo Room – Play Ludo Online & Win Real Cash',
		description:
			'Play Ludo Online on Ludo Room and Win Real cash. Instant Withdrawals, Secure transactions, No bots, Anti-Cheat system, and 24x7 support. Join now!',
		keywords:
			'Ludo Player, Ludo game, Play Ludo Online, Win Real Cash, Online Ludo, Ludo Game, Ludo Real Money, Ludo Cash Game, Secure Ludo Game, Instant Withdrawal Ludo, Fair Play Ludo, Ludo Room, Real Cash Ludo, Online Gaming, Ludo Platform, apna ludo, khelbro, rkludo, rkadda',
	},
	'/support': {
		title: 'Customer Support – Ludo Room',
		description:
			'Need help? Contact Ludo Room’s 24x7 customer support team for any issues regarding account, withdrawal, or gameplay queries.',
		keywords:
			'Ludo Room support, customer service, Ludo game help, withdrawal support, Ludo cash game issues, account assistance',
	},
	'/login': {
		title: 'Log In – Ludo Room',
		description:
			'Login to Ludo Room and continue playing Ludo online for real cash. Secure access with your account and instant withdrawals.',
		keywords:
			'Ludo Room login, login Ludo game, Ludo cash login, Ludo real money, play Ludo for cash, sign in Ludo game',
	},
	'/register': {
		title: 'Register – Ludo Room',
		description:
			'Register for Ludo Room, the platform where you can play Ludo online and win real cash. Sign up now with your mobile number to start playing!',
		keywords:
			'Ludo Room register, sign up Ludo, play Ludo for cash, Ludo real money, register Ludo game, Ludo cash registration',
	},
	'/terms': {
		title: 'Terms & Conditions – Ludo Room',
		description:
			'Read the terms and conditions of Ludo Room. Understand the rules, policies, and guidelines for playing Ludo online and winning real cash.',
		keywords:
			'Ludo Room terms, terms and conditions, Ludo game rules, Ludo policies, Ludo cash game terms, online Ludo rules',
	},
	'/responsible-gaming': {
		title: 'Responsible Gaming – Ludo Room',
		description:
			'Learn about responsible gaming practices at Ludo Room. Understand the risks involved in real-money gaming and how to play responsibly.',
	},
};

export const publicPaths = [
	...Object.keys(publicPages),
	...policySections.map((section) => '/terms/' + section),
];

