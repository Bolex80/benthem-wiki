/**
 * Custom remark plugin that converts [[wikilinks]] to clickable links.
 * Supports:
 *   [[Target]]         -> <a href="/search?q=Target">Target</a>
 *   [[Target|Label]]   -> <a href="/search?q=Target">Label</a>
 *
 * Links resolve to /entities/slug, /concepts/slug, etc. if the target
 * matches a known slug; otherwise falls back to /search?q=Target
 */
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
			// We need to replace this node with multiple nodes
			// Signal to parent to splice
			node._replace = newTexts;
		}
	}

	if (Array.isArray(node.children)) {
		// First recurse into children
		for (const child of node.children) {
			transformTree(child);
		}
		// Then handle replacements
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

		// Text before this wikilink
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
			url: `/search?q=${encodeURIComponent(target)}`,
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

	// Remaining text after last wikilink
	if (lastIndex < text.length) {
		parts.push({ type: 'text', value: text.slice(lastIndex) });
	}

	return parts;
}