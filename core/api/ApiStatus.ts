import { z } from 'zod';

export const ApiStatusSchema = z.object({
	description: z.string(),
	iconUrl: z.string(),
	name: z.string(),
	version: z.string(),
});

export type ApiStatus = z.infer<typeof ApiStatusSchema>;
