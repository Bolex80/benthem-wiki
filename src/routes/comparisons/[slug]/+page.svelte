<script lang="ts">
	interface PageData {
		title: string;
		html: string;
		metadata: Record<string, unknown>;
		slug: string;
		type: string;
	}

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>{data.title} — Wiki</title>
</svelte:head>

<!-- Breadcrumb -->
<nav class="mb-4 text-sm text-gray-500">
	<a href="/" class="hover:text-gray-300">Home</a>
	<span class="mx-1">›</span>
	<a href="/comparisons" class="hover:text-gray-300">Comparisons</a>
	<span class="mx-1">›</span>
	<span class="text-gray-300">{data.title}</span>
</nav>

<article class="wiki-content">
	{@html data.html}
</article>

<!-- Metadata -->
{#if Object.keys(data.metadata).length > 0}
	<details class="mt-8 border border-gray-800 rounded-lg">
		<summary class="px-4 py-2 text-sm text-gray-400 cursor-pointer hover:text-gray-200">
			Page Metadata
		</summary>
		<pre class="px-4 py-2 text-xs text-gray-500 overflow-x-auto">{JSON.stringify(data.metadata, null, 2)}</pre>
	</details>
{/if}
