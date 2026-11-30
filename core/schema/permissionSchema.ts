import { z } from 'zod';
import { Permissions, PermissionState } from '../generated/enums.js';

export const PermissionSchema = z.object({
	id: z.string(),
	roleId: z.string(),
	channelId: z.string().optional(),
	permission: z.enum(Permissions),
	state: z.enum(PermissionState),
});

export type Permission = z.infer<typeof PermissionSchema>;
