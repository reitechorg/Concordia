import { z } from 'zod';
import { idSchema } from './idSchema';
import { memberSchema } from './memberSchema';
import { dateSchema } from './dateSchema';
import { fileSchema } from './fileSchema';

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
