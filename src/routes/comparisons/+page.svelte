<script lang="ts">
	interface PageData {
		pages: Array<{
			slug: string;
			title: string;
			type: string;
			metadata: Record<string, unknown>;
		}>;
	}

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Comparisons — Wiki</title>
</svelte:head>

<h1 class="text-3xl font-bold text-white mb-6">⚖️ Comparisons</h1>

{#if data.pages.length === 0}
	<p class="text-gray-400">No comparisons found.</p>
{:else}
	<div class="grid gap-3 sm:grid-cols-2">
		{#each data.pages as page}
			<a
				href="/comparisons/{page.slug}"
				class="block p-4 bg-gray-900 border border-gray-800 rounded-lg hover:border-blue-500 hover:bg-gray-800 transition-colors"
			>
				<h2 class="text-lg font-medium text-white">{page.title}</h2>
				{#if page.metadata.description}
					<p class="text-sm text-gray-400 mt-1">{page.metadata.description}</p>
				{/if}
			</a>
		{/each}
	</div>
{/if}
