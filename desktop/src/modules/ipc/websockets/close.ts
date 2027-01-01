import { closedByClient, websockets } from './create.js';

export default function closeAll() {
	let socket = websockets.pop();
	while (socket !== undefined) {
		closedByClient.add(socket.ws);
		socket.ws.close();
		socket = websockets.pop();
	}
}
