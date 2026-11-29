import { z } from 'zod';

export const channelSchema = z.object({
	id: z.string(),
	title: z.string(),
	description: z.string().optional(),
});
export type Channel = z.infer<typeof channelSchema>;
