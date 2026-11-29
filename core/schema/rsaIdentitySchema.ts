import { z } from 'zod';

export const rsaIdentityUserDefaultsSchema = z.object({
	username: z.string(),
	description: z.string(),
	profilePictureUrl: z.string().optional(),
});
export type RsaIdentityUserDefaults = z.infer<typeof rsaIdentityUserDefaultsSchema>;

export const rsaIdentitySchema = z.object({
	id: z.string(),
	user: rsaIdentityUserDefaultsSchema,
	publicKey: z.string(),
});
export type RsaIdentity = z.infer<typeof rsaIdentitySchema>;
