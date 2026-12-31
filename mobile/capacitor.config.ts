import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
	appId: 'com.reitech.concordia',
	appName: 'concordia',
	webDir: '../desktop/dist/build',
	backgroundColor: '#0f0f0f',
	android: {
		backgroundColor: '#0f0f0f',
	},
	server: {
		androidScheme: 'http',
	},
};

export default config;
