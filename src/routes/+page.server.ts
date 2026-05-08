import { getHomepage } from '$lib/wiki-reader.js';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async () => {
	const home = await getHomepage();
	if (home) {
		return {
			home: {
				title: home.title,
				html: home.html,
				metadata: home.metadata
			}
		};
	}
	return { home: null };
};