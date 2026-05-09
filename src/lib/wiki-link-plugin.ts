/**
 * Custom remark plugin that converts [[wikilinks]] to clickable links.
 *
 * Resolves slugs against the actual wiki file structure:
 *   [[Target]]         -> <a href="/entities/target">Target</a>
 *   [[Target|Label]]   -> <a href="/entities/target">Label</a>
 *   [[clawdio-agent]]  -> <a href="/entities/clawdio-agent">clawdio-agent</a>
 *
 * If no file is found for the slug, falls back to /search?q=Target.
 */

import { existsSync } from 'fs';
import { join } from 'path';

const WIKI_DIR = process.env.WIKI_DIR || '/opt/data/wiki';
const TYPE_DIRS = ['entities', 'concepts', 'comparisons', 'queries'];

/**
 * Resolve a page slug to a URL path by checking actual files on disk.
 */
function resolveSlug(slug: string): string {
	for (const dir of TYPE_DIRS) {
		const candidate = join(WIKI_DIR, dir, slug + '.md');
		if (existsSync(candidate)) {
			return '/' + dir + '/' + slug;
		}
	}
	if (slug === 'index') return '/';
	return '/search?q=' + encodeURIComponent(slug);
}

export function wikiLink() {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	return (tree: any) => {
		transformTree(tree);
	};
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function transformTree(node: any): void {
	if (!node || typeof node !== 'object') return;

	if (node.type === 'text' && typeof node.value === 'string') {
		const newTexts = parseWikiLinks(node.value);
		if (newTexts !== null) {
			node._replace = newTexts;
		}
	}

	if (Array.isArray(node.children)) {
		for (const child of node.children) {
			transformTree(child);
		}
		const newChildren: unknown[] = [];
		for (const child of node.children) {
			if (child._replace) {
				newChildren.push(...child._replace);
			} else {
				newChildren.push(child);
			}
		}
		node.children = newChildren;
	}
}

function parseWikiLinks(text: string): unknown[] | null {
	const regex = /\[\[([^\]]+)\]\]/g;
	let match: RegExpExecArray | null;
	const parts: unknown[] = [];
	let lastIndex = 0;
	let found = false;

	while ((match = regex.exec(text)) !== null) {
		found = true;

		if (match.index > lastIndex) {
			parts.push({ type: 'text', value: text.slice(lastIndex, match.index) });
		}

		const inner = match[1];
		const pipeIndex = inner.indexOf('|');
		let target: string;
		let label: string;

		if (pipeIndex >= 0) {
			target = inner.slice(0, pipeIndex).trim();
			label = inner.slice(pipeIndex + 1).trim();
		} else {
			target = inner.trim();
			label = target;
		}

		// Convert target to URL-friendly slug
		const urlSlug = target
			.toLowerCase()
			.replace(/\s+/g, '-')
			.replace(/[^a-z0-9-]/g, '');

		parts.push({
			type: 'link',
			url: resolveSlug(urlSlug),
			title: null,
			children: [
				{ type: 'text', value: label }
			],
			data: {
				hProperties: {
					className: 'wiki-link'
				}
			}
		});

		lastIndex = match.index + match[0].length;
	}

	if (!found) return null;

	if (lastIndex < text.length) {
		parts.push({ type: 'text', value: text.slice(lastIndex) });
	}

	return parts;
}
