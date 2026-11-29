import { z } from 'zod';

// Object is only partial. See github API docs for more fields
export const githubReleaseAsset = z.object({
	name: z.string(),
	browser_download_url: z.string(),
});

// Object is only partial. See github API docs for more fields
export const githubReleaseSchema = z.object({
	url: z.string(),
	assets_url: z.string(),
	upload_url: z.string(),
	html_url: z.string(),
	id: z.number(),
	tag_name: z.string(),
	assets: z.array(githubReleaseAsset),
});
export type GithubRelease = z.infer<typeof githubReleaseSchema>;

export const githubReleasesResponseSchema = z.array(githubReleaseSchema);
export type GithubReleasesResponse = z.infer<typeof githubReleasesResponseSchema>;
