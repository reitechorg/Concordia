import { z } from 'zod';

export enum LoginState {
	LOGIN = 'login',
	REGISTER = 'register',
	PASSWORD = 'password',
}

export const ApiInitSchema = z.object({ action: z.enum(LoginState), challenge: z.string(), challengeId: z.string(), message: z.string() });

export type ApiInit = z.infer<typeof ApiInitSchema>;
