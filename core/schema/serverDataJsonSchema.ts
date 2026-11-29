import { z } from 'zod';

export const serverDataJsonSchema = z.object({
	lastUpdate: z.number(),
	version: z.string().optional(),
});
export type ServerDataJson = z.infer<typeof serverDataJsonSchema>;
