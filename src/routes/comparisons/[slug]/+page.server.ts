import { getWikiPage } from '$lib/wiki-reader.js';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async ({ params }) => {
	const page = await getWikiPage('comparison', params.slug);
	if (!page) {
		throw error(404, { message: `Comparison not found: ${params.slug}` });
	}
	return {
		title: page.title,
		html: page.html,
		metadata: page.metadata,
		slug: page.slug,
		type: page.type
	};
};