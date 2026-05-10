/// <reference types="vite/client" />

type KeyMuseGlobalKeyEvent = {
	code: string;
	state: 'DOWN' | 'UP';
};

type KeyMuseBackgroundStatus = {
	enabled: boolean;
	available: boolean;
	error?: string;
};

interface Window {
	keyMuse?: {
		platform: string;
		getBackgroundListening: () => Promise<KeyMuseBackgroundStatus>;
		setBackgroundListening: (enabled: boolean) => Promise<KeyMuseBackgroundStatus>;
		onBackgroundStatus: (callback: (status: KeyMuseBackgroundStatus) => void) => () => void;
		onGlobalKeyEvent: (callback: (event: KeyMuseGlobalKeyEvent) => void) => () => void;
	};
}
