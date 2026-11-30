import { z } from 'zod';
import { rsaIdentitySchema } from './rsaIdentitySchema.js';
import { channelSchema } from './channelSchema.js';

export const serverSchema = z.object({
	id: z.number(),
	identityId: z.string(),
	name: z.string(),
	description: z.string().optional(),
	serverUrl: z.string(),
	iconUrl: z.url().optional(),
	username: z.string(),
	token: z.string(),
	channels: channelSchema.array(),
	identity: rsaIdentitySchema.optional(),
});
export type Server = z.infer<typeof serverSchema>;
