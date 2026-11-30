import { z } from 'zod';
import { RoleSchema } from '../schema/roleSchema.js';

export const ApiUserSchema = z.object({
	status: z.number(),
	data: z.object({
		createdAt: z.string(),
		updatedAt: z.string(),
		id: z.string(),
		name: z.string(),
		profileUrl: z.string().optional(),
		publicKey: z.string(),
		roles: z.array(RoleSchema),
	}),
});

export type ApiUser = z.infer<typeof ApiUserSchema>;
