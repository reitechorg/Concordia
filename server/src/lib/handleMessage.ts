import { WebSocket } from '@fastify/websocket';

export function incomingMessage(msg: Buffer, socket: WebSocket) {
	const text = msg.toString();

	if (text === 'ping') return socket.send('pong');
}

export function UpdateConnections(type: 'newMessage' | 'newAttachment' | 'newChannel' | 'deletedChannel', data: unknown) {
	connections.forEach(connection => {
		connection.send(
			JSON.stringify({
				type: type,
				serverURL: process.env.URL,
				data: data,
			}),
		);
	});
}

export const connections: WebSocket[] = [];
