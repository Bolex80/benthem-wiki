import { readFile, readdir, stat } from 'fs/promises';
import { join, extname, basename, relative } from 'path';
import { parseMarkdown } from './wiki.js';

export interface WikiPage {
	slug: string;
	title: string;
	type: string; // 'entity' | 'concept' | 'comparison' | 'query' | 'system'
	path: string;
	metadata: Record<string, unknown>;
	html: string;
	rawContent: string;
}

const WIKI_DIR = process.env.WIKI_DIR || '/opt/data/wiki';
const TYPE_MAP: Record<string, string> = {
	entities: 'entity',
	concepts: 'concept',
	comparisons: 'comparison',
	queries: 'query'
};

/**
 * Get the base wiki directory path.
 */
export function getWikiDir(): string {
	return WIKI_DIR;
}

/**
 * Read a specific wiki page by its type and slug.
 */
export async function getWikiPage(type: string, slug: string): Promise<WikiPage | null> {
	const filePath = await findFile(type, slug);
	if (!filePath) return null;

	const content = await readFile(filePath, 'utf-8');
	const { metadata, html, rawContent } = await parseMarkdown(content);

	return {
		slug,
		title: (metadata.title as string) || slugToTitle(slug),
		type,
		path: filePath,
		metadata,
		html,
		rawContent
	};
}

/**
 * Get the homepage (index.md).
 */
export async function getHomepage(): Promise<WikiPage | null> {
	const filePath = join(WIKI_DIR, 'index.md');
	try {
		const content = await readFile(filePath, 'utf-8');
		const { metadata, html, rawContent } = await parseMarkdown(content);
		return {
			slug: 'index',
			title: (metadata.title as string) || 'Wiki Home',
			type: 'system',
			path: filePath,
			metadata,
			html,
			rawContent
		};
	} catch {
		return null;
	}
}

/**
 * Get all wiki pages, optionally filtered by type.
 */
export async function getAllPages(typeFilter?: string): Promise<WikiPage[]> {
	const pages: WikiPage[] = [];

	// Get index
	const homepage = await getHomepage();
	if (homepage && (!typeFilter || typeFilter === 'system')) {
		pages.push(homepage);
	}

	// Scan type directories
	const types = typeFilter ? [Object.entries(TYPE_MAP).find(([, v]) => v === typeFilter)?.[0] || typeFilter] : Object.keys(TYPE_MAP);

	for (const typeDir of types) {
		const dirPath = join(WIKI_DIR, typeDir);
		let entries;
		try {
			entries = await readdir(dirPath);
		} catch {
			continue;
		}

		for (const entry of entries) {
			if (extname(entry) !== '.md') continue;
			const slug = basename(entry, '.md');
			const filePath = join(dirPath, entry);
			const type = TYPE_MAP[typeDir] || 'system';

			try {
				const content = await readFile(filePath, 'utf-8');
				const { metadata, html, rawContent } = await parseMarkdown(content);

				pages.push({
					slug,
					title: (metadata.title as string) || slugToTitle(slug),
					type,
					path: relative(WIKI_DIR, filePath),
					metadata,
					html,
					rawContent
				});
			} catch (e) {
				console.error(`Error parsing ${filePath}:`, e);
			}
		}
	}

	return pages;
}

/**
 * Get all pages for search indexing (lighter — no HTML rendering).
 */
export async function getSearchIndex(): Promise<{ slug: string; title: string; type: string; content: string; path: string }[]> {
	const pages = await getAllPages();
	return pages.map(p => ({
		slug: p.slug,
		title: p.title,
		type: p.type,
		content: p.rawContent,
		path: `/${p.type === 'system' ? '' : p.type + 's/'}${p.slug}`
	}));
}

/**
 * Find a markdown file for a given type and slug.
 * Tries slug.md first, then slug/index.md.
 */
async function findFile(type: string, slug: string): Promise<string | null> {
	const typeDir = Object.entries(TYPE_MAP).find(([, v]) => v === type)?.[0] || type;
	const candidates = [
		join(WIKI_DIR, typeDir, `${slug}.md`),
		join(WIKI_DIR, typeDir, slug, 'index.md')
	];

	for (const candidate of candidates) {
		try {
			const s = await stat(candidate);
			if (s.isFile()) return candidate;
		} catch {
			continue;
		}
	}
	return null;
}

/**
 * Convert a slug to a human-readable title.
 */
function slugToTitle(slug: string): string {
	return slug
		.replace(/[-_]/g, ' ')
		.replace(/\b\w/g, c => c.toUpperCase());
}