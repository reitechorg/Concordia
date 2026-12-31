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
	publicKeys: z.object({
		dsaPublic: z.string(),
		kemPublic: z.string(),
	}),
});
export type RsaIdentity = z.infer<typeof rsaIdentitySchema>;

export const storedIdentitySchema = z.object({
	kem: z.object({
		public: z.string(),
		private: z.string(),
	}),
	dsa: z.object({ public: z.string(), private: z.string() }),
});
export type StoredIdentity = z.infer<typeof storedIdentitySchema>;

export const exportedIdentitySchema = z.object({
	...storedIdentitySchema.shape,
	...rsaIdentitySchema.shape,
});
export type ExportedIdentitySchema = z.infer<typeof exportedIdentitySchema>;
