import { z } from 'zod';
import { idSchema } from './idSchema.js';
import { memberSchema } from './memberSchema.js';
import { dateSchema } from './dateSchema.js';
import { fileSchema } from './fileSchema.js';

export const messageSchema = z.object({
	id: idSchema,
	text: z.string().optional(),
	files: fileSchema.array(),
	authorId: idSchema,
	channelId: idSchema,
	createdAt: dateSchema,
	updatedAt: dateSchema,

	author: memberSchema.optional(),
});

export type Message = z.infer<typeof messageSchema>;
