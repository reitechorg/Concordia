import { HttpMethod } from '@concordia/core/schema/httpMethodSchema';
import { logError } from './logger';

export default async function apiRequest(method: HttpMethod.DELETE, url: string, body?: unknown, token?: string): Promise<boolean>;
export default async function apiRequest<TResponse = unknown>(
	method: HttpMethod,
	url: string,
	body?: unknown,
	token?: string,
): Promise<TResponse | boolean>;
export default async function apiRequest<TResponse = unknown>(
	method: HttpMethod,
	url: string,
	body?: unknown,
	token?: string,
): Promise<TResponse | boolean> {
	if (method === HttpMethod.DELETE) return apiDelete(url, token);

	try {
		const response = await fetch(url, {
			method,
			headers: {
				'Content-Type': 'application/json',
				'authorization': token ?? '',
			},
			body: body ? JSON.stringify(body) : undefined,
		});

		if (response.status !== 200) {
			logError(`Failed api request to ${url}`, response);

			return false;
		}
		const data = (await response.json()) as TResponse;
		return data;
	} catch (e) {
		console.error('Error in apiRequest', e);
		return false;
	}
}

async function apiDelete(url: string, token?: string) {
	try {
		const response = await fetch(url, {
			method: 'DELETE',
			headers: {
				authorization: token ?? '',
			},
		});

		if (response.status !== 200) return false;

		return true;
	} catch (e) {
		console.error('Error in apiRequest', e);
		return false;
	}
}
