import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
	appId: 'com.reitech.concordia',
	appName: 'concordia',
	webDir: '../desktop/dist/build',
	server: {
		androidScheme: 'http',
	},
};

export default config;
