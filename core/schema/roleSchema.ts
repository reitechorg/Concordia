import { z } from 'zod';
import { PermissionSchema } from './permissionSchema.js';

export const RoleSchema = z.object({
	title: z.string(),
	permissions: z.array(PermissionSchema),
});

export type Role = z.infer<typeof RoleSchema>;
