import { getAllPages } from '$lib/wiki-reader.js';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async () => {
	const pages = await getAllPages('comparison');
	return { pages };
};