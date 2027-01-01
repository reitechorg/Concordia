import { BrowserWindow, Notification } from 'electron';
import { iconPath } from '../utils/icon.js';

let _win: BrowserWindow | null = null;

export function InitNotifications(win: BrowserWindow) {
	_win = win;
}

export function ShowNotification(title: string, body: string) {
	new Notification({
		title,
		body,
		icon: iconPath,
		subtitle: '123',
		urgency: 'normal',
	}).show();
}

export function ShowNotificationIfNotFocused(title: string, body: string) {
	if (!_win?.isFocused()) {
		ShowNotification(title, body);
	}
}
