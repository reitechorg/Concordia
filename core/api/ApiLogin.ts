import { z } from 'zod';
import { memberSchema } from '../schema/memberSchema.js';

export const ApiLoginSchema = z.object({ status: z.number(), token: z.string(), user: memberSchema });

export type ApiLogin = z.infer<typeof ApiLoginSchema>;
