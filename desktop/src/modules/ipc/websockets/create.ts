import { BrowserWindow, net } from 'electron';
import { logError, logInfo } from '../../../utils/logger.js';

export let websockets: {
	server: string;
	ws: Electron.WebSocket;
	lastSeen: number;
	lost: () => void;
}[] = [];

const heartbeat = () => {
	[...websockets].forEach(({ ws, lastSeen, lost }) => {
		if (Date.now() - lastSeen > 45_000) {
			lost(); // Don't wait for the close handshake
			ws.close();
			return;
		}
		ws.send('ping');
	});
};
setInterval(heartbeat, 20_000);

let wsErrors: {
	server: string;
	count: number;
}[] = [];

export const closedByClient = new WeakSet<Electron.WebSocket>();

export default function CreateWebSocket(server: string, win: BrowserWindow, token: string) {
	if (websockets.some(x => x.server === server)) return;

	const ws = new net.WebSocket(`${server}/ws`, {
		headers: {
			Authorization: token,
		},
	});
	logInfo(`Creating WS ${server}/ws`);

	ws.onopen = () => {
		logInfo(`WS connected ${server}/ws`);
		websockets.push({
			server: server,
			ws: ws,
			lastSeen: Date.now(),
			lost,
		});
		wsErrors = wsErrors.filter(errors => errors.server !== server);
	};

	ws.onerror = () => {
		logError('WS error');
	};

	let handled = false;
	const lost = () => {
		if (handled) return;
		handled = true;
		logInfo(`WS closed ${server}/ws`);
		websockets = websockets.filter(x => x.ws !== ws);
		if (!closedByClient.has(ws)) errorHandle(server, win, token);
	};

	ws.onclose = lost;

	ws.onmessage = (msg: { data: string }) => {
		const entry = websockets.find(x => x.ws === ws);
		if (entry) entry.lastSeen = Date.now();

		if (msg.data.startsWith('{')) return win.webContents.send('ws:message', JSON.parse(msg.data));

		if (msg.data === 'Hello, world!' || msg.data === 'pong') return;

		logInfo(msg.data);
	};

	return ws;
}

function errorHandle(server: string, win: BrowserWindow, token: string) {
	let error = wsErrors.find(ws => ws.server === server);

	if (!error) {
		error = {
			server: server,
			count: 1,
		};
		wsErrors.push(error);
	}

	let retry = Math.min(1000 * error.count, 30_000);
	if (error.count > 5) retry *= 2;

	logError(`${server} failed ${error.count} time${error.count > 0 ? 's' : ''}, retrying in ${retry / 1000}s`);

	// Delayed retry
	websockets = websockets.filter(ws => ws.server !== server);
	setTimeout(() => {
		CreateWebSocket(server, win, token);
	}, retry);

	error.count += 1;
}
