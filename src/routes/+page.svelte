<script lang="ts">
	import { getHomepage } from '$lib/wiki-reader.js';

	interface PageData {
		home: {
			title: string;
			html: string;
			metadata: Record<string, unknown>;
		} | null;
	}

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>{data.home?.title || 'Wiki'}</title>
</svelte:head>

{#if data.home}
	<div class="wiki-content">
		{@html data.home.html}
	</div>
{:else}
	<div class="text-center py-16">
		<div class="text-6xl mb-4">📖</div>
		<h1 class="text-2xl font-bold text-white mb-2">Welcome to the Wiki</h1>
		<p class="text-gray-400">No index.md found. Create one in your wiki directory to get started.</p>
	</div>
{/if}