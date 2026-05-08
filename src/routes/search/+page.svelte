<script lang="ts">
	import Fuse from 'fuse.js';

	interface SearchEntry {
		slug: string;
		title: string;
		type: string;
		content: string;
		path: string;
	}

	interface PageData {
		index: SearchEntry[];
	}

	let { data }: { data: PageData } = $props();

	let query = $state('');
	let results: Fuse.FuseResult<SearchEntry>[] = $state([]);

	// Create fuse instance from server data
	const fuse = $derived(new Fuse(data.index, {
		keys: [
			{ name: 'title', weight: 2 },
			{ name: 'content', weight: 1 }
		],
		threshold: 0.4,
		includeScore: true,
		minMatchCharLength: 2
	}));

	function search() {
		if (query.trim().length < 2) {
			results = [];
			return;
		}
		results = fuse.search(query);
	}

	function typeIcon(type: string): string {
		const icons: Record<string, string> = {
			entity: '🏢',
			concept: '💡',
			comparison: '⚖️',
			query: '🔍',
			system: '📖'
		};
		return icons[type] || '📄';
	}
</script>

<svelte:head>
	<title>Search — Wiki</title>
</svelte:head>

<div class="max-w-2xl mx-auto">
	<h1 class="text-3xl font-bold text-white mb-6">🔎 Search</h1>

	<div class="relative mb-6">
		<input
			type="text"
			bind:value={query}
			oninput={search}
			placeholder="Search the wiki..."
			class="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
		/>
		{#if query}
			<button
				onclick={() => { query = ''; results = []; }}
				class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
			>
				✕
			</button>
		{/if}
	</div>

	{#if query && results.length === 0}
		<p class="text-gray-500 text-center py-8">No results found for "{query}"</p>
	{:else if results.length > 0}
		<p class="text-sm text-gray-400 mb-4">{results.length} result{results.length !== 1 ? 's' : ''}</p>
		<div class="space-y-2">
			{#each results as result}
				<a
					href={result.item.path}
					class="block p-4 bg-gray-900 border border-gray-800 rounded-lg hover:border-blue-500 hover:bg-gray-800 transition-colors"
				>
					<div class="flex items-center gap-2 mb-1">
						<span>{typeIcon(result.item.type)}</span>
						<span class="font-medium text-white">{result.item.title}</span>
						<span class="text-xs px-2 py-0.5 bg-gray-800 rounded text-gray-400">{result.item.type}</span>
					</div>
					<p class="text-sm text-gray-400 line-clamp-2">{result.item.content.slice(0, 200)}…</p>
				</a>
			{/each}
		</div>
	{/if}
</div>