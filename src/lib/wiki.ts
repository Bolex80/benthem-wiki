import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import { wikiLink } from './wiki-link-plugin.js';
import { rehypeShiki } from './shiki-plugin.js';

/**
 * Parse markdown content with YAML frontmatter.
 * Returns { metadata, html, rawContent }
 */
export async function parseMarkdown(content: string): Promise<{
	metadata: Record<string, unknown>;
	html: string;
	rawContent: string;
}> {
	const { data: metadata, content: body } = matter(content);

	const processor = unified()
		.use(remarkParse)
		.use(remarkGfm)
		.use(wikiLink)
		.use(remarkRehype, { allowDangerousHtml: false })
		.use(rehypeShiki)
		.use(rehypeStringify);

	const vfile = await processor.process(body);

	return {
		metadata: metadata as Record<string, unknown>,
		html: String(vfile.value),
		rawContent: body
	};
}

export type { VFile };