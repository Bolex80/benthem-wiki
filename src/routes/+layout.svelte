<script lang="ts">
	import '../app.css';

	interface Props {
		children: import('svelte').Snippet;
	}

	let { children }: Props = $props();

	const navItems = [
		{ href: '/', label: 'Home', icon: '🏠' },
		{ href: '/entities', label: 'Entities', icon: '🏢' },
		{ href: '/concepts', label: 'Concepts', icon: '💡' },
		{ href: '/comparisons', label: 'Comparisons', icon: '⚖️' },
		{ href: '/queries', label: 'Queries', icon: '🔍' }
	];

	let mobileMenuOpen = $state(false);

	function toggleMenu() {
		mobileMenuOpen = !mobileMenuOpen;
	}
</script>

<div class="min-h-screen bg-gray-950 text-gray-100">
	<!-- Navigation -->
	<nav class="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="flex items-center justify-between h-14">
				<!-- Logo / Title -->
				<a href="/" class="flex items-center gap-2 text-lg font-bold text-white hover:text-blue-400 transition-colors">
					<span class="text-2xl">📖</span>
					<span class="hidden sm:inline">Wiki</span>
				</a>

				<!-- Desktop Nav -->
				<div class="hidden md:flex items-center gap-1">
					{#each navItems as item}
						<a
							href={item.href}
							class="px-3 py-2 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-gray-800 transition-colors flex items-center gap-1.5"
						>
							<span>{item.icon}</span>
							<span>{item.label}</span>
						</a>
					{/each}
				</div>

				<!-- Search (always visible) -->
				<div class="flex items-center gap-2">
					<a
						href="/search"
						class="px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-gray-800 transition-colors flex items-center gap-1.5"
					>
						<span>🔎</span>
						<span class="hidden sm:inline">Search</span>
					</a>

					<!-- Mobile menu button -->
					<button
						onclick={toggleMenu}
						class="md:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800"
					>
						<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							{#if mobileMenuOpen}
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
							{:else}
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
							{/if}
						</svg>
					</button>
				</div>
			</div>
		</div>

		<!-- Mobile menu -->
		{#if mobileMenuOpen}
			<div class="md:hidden border-t border-gray-800 bg-gray-900">
				<div class="px-4 py-3 space-y-1">
					{#each navItems as item}
						<a
							href={item.href}
							onclick={() => (mobileMenuOpen = false)}
							class="block px-3 py-2 rounded-lg text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
						>
							{item.icon} {item.label}
						</a>
					{/each}
				</div>
			</div>
		{/if}
	</nav>

	<!-- Main content -->
	<main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
		{@render children()}
	</main>

	<!-- Footer -->
	<footer class="border-t border-gray-800 mt-12">
		<div class="max-w-7xl mx-auto px-4 py-4 text-center text-xs text-gray-500">
			Wiki — Powered by SvelteKit
		</div>
	</footer>
</div>