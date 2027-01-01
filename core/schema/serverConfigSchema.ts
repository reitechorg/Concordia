import z from 'zod';

export const serverConfigSchema = z.object({
	open: z.boolean(),
	name: z.string(),
	description: z.string(),
	logEvents: z.boolean(),
	url: z.string(),
});

export type ServerConfig = z.infer<typeof serverConfigSchema>;
