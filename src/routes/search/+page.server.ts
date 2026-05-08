import { getSearchIndex } from '$lib/wiki-reader.js';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async () => {
	const index = await getSearchIndex();
	return { index };
};