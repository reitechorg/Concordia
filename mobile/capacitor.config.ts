import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
	appId: 'com.reitech.concordia',
	appName: 'concordia',
	webDir: '../desktop/dist/build',
	backgroundColor: '#0f0f0f',
	android: {
		backgroundColor: '#0f0f0f',
		buildOptions: {
			releaseType: 'APK',
			signingType: 'apksigner',
			keystorePath: process.env.ANDROID_KEYSTORE_PATH,
			keystorePassword: process.env.ANDROID_KEYSTORE_PASSWORD,
			keystoreAlias: 'concordia',
			keystoreAliasPassword: process.env.ANDROID_KEYSTORE_PASSWORD,
		},
	},
	server: {
		androidScheme: 'http',
	},
};

export default config;
