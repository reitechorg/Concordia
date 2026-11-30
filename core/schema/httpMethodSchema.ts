import z from 'zod';

export enum HttpMethod {
	GET = 'GET',
	POST = 'POST',
	PUT = 'PUT',
	DELETE = 'DELETE',
}

export const httpMethodSchema = z.enum(HttpMethod);
