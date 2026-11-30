import { z } from 'zod';
import { memberSchema } from './memberSchema.js';

export const fileSchema = z.object({
	id: z.string(),
	filename: z.string(),
	mimetype: z.string(),
	url: z.string(),
	author: memberSchema,
});

export type File = z.infer<typeof fileSchema>;
