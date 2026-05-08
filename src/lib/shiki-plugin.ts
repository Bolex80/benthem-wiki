import { createHighlighter, type Highlighter } from 'shiki';

let highlighterPromise: Promise<Highlighter> | null = null;

async function getHighlighter(): Promise<Highlighter> {
	if (!highlighterPromise) {
		highlighterPromise = createHighlighter({
			themes: ['github-dark', 'github-light'],
			langs: [
				'javascript',
				'typescript',
				'python',
				'bash',
				'shell',
				'json',
				'yaml',
				'markdown',
				'html',
				'css',
				'sql',
				'dockerfile',
				'rust',
				'go',
				'java'
			]
		});
	}
	return highlighterPromise;
}

/**
 * Rehype plugin that uses Shiki for syntax highlighting of code blocks.
 */
export function rehypeShiki() {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	return async (tree: any) => {
		const codeBlocks: { node: any; idx: number; parent: any }[] = [];

		findCodeBlocks(tree, null, codeBlocks);

		if (codeBlocks.length === 0) return;

		const highlighter = await getHighlighter();

		for (const { node, idx, parent } of codeBlocks) {
			const lang = getLanguage(node);
			const code = getCode(node);

			if (!code) continue;

			const validLangs = highlighter.getLoadedLanguages();
			const resolvedLang = validLangs.includes(lang) ? lang : 'text';

			try {
				const html = highlighter.codeToHtml(code, {
					lang: resolvedLang,
					themes: {
						dark: 'github-dark',
						light: 'github-light'
					}
				});

				// Replace the <code> element with highlighted HTML
				// We need to set the raw HTML on the parent pre element
				if (parent && Array.isArray(parent.children) && idx !== undefined) {
					parent.children[idx] = {
						type: 'raw',
						value: html
					};
				}
			} catch {
				// Fallback: leave as plain text
			}
		}
	};
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function findCodeBlocks(tree: any, parent: any, results: { node: any; idx: number; parent: any }[]) {
	if (!tree || typeof tree !== 'object') return;

	if (tree.type === 'element' && tree.tagName === 'pre') {
		// This is a <pre> block — find its parent and index
		return;
	}

	if (Array.isArray(tree.children)) {
		for (let i = 0; i < tree.children.length; i++) {
			const child = tree.children[i];
			if (
				child &&
				typeof child === 'object' &&
				child.type === 'element' &&
				child.tagName === 'pre'
			) {
				results.push({ node: child, idx: i, parent: tree });
			} else if (child && typeof child === 'object') {
				findCodeBlocks(child, tree, results);
			}
		}
	}
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getLanguage(node: any): string {
	if (node.properties?.className) {
		const classes = Array.isArray(node.properties.className)
			? node.properties.className
			: [node.properties.className];
		for (const cls of classes) {
			if (typeof cls === 'string' && cls.startsWith('language-')) {
				return cls.replace('language-', '');
			}
		}
	}
	// Check children (code element inside pre)
	if (node.children) {
		for (const child of node.children) {
			if (child.properties?.className) {
				const classes = Array.isArray(child.properties.className)
					? child.properties.className
					: [child.properties.className];
				for (const cls of classes) {
					if (typeof cls === 'string' && cls.startsWith('language-')) {
						return cls.replace('language-', '');
					}
				}
			}
		}
	}
	return 'text';
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getCode(node: any): string {
	if (node.type === 'raw') return '';
	if (node.children) {
		for (const child of node.children) {
			if (child.type === 'text') return child.value || '';
			if (child.type === 'element' && child.tagName === 'code') {
				return extractText(child);
			}
		}
	}
	return '';
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractText(node: any): string {
	if (node.type === 'text') return node.value || '';
	if (node.children) {
		return node.children.map(extractText).join('');
	}
	return '';
}