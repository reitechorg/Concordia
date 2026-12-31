import type { Channel as T_Channel } from '../schema/channelSchema.js';
import type { Message as T_Message } from '../schema/messageSchema.js';

export type WebsocketMessage =
	| {
			type: 'newMessage' | 'newAttachment';
			serverURL: string;
			data: newMessage;
	  }
	| {
			type: 'newChannel';
			serverURL: string;
			data: newChannel;
	  }
	| {
			type: 'deletedChannel';
			serverURL: string;
			data: deletedChannel;
	  };

export type newMessage = {
	message: T_Message;
	nonce?: string; // Set by the sender, used to replace its placeholder message
};

export type newChannel = {
	channel: T_Channel;
};

export type deletedChannel = {
	channelId: string;
};
