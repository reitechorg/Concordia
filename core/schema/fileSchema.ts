import { z } from 'zod';
import { memberSchema } from './memberSchema';

export const fileSchema = z.object({
	id: z.string(),
	filename: z.string(),
	minetype: z.string(),
	url: z.string(),
	author: memberSchema,
});

export type File = z.infer<typeof fileSchema>;
