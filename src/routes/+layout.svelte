<script lang="ts">
	import favicon from "$lib/assets/favicon.svg";
	import "../app.scss";
	import "../answerer.scss";
	import Header from "../components/Header.svelte";
	import Footer from "../components/Footer.svelte";

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>ctrl alt decode</title>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link
		rel="preconnect"
		href="https://fonts.gstatic.com"
		crossorigin="anonymous"
	/>
	<link
		href="https://fonts.googleapis.com/css2?family=Crimson+Pro:ital,wght@0,200..900;1,200..900&family=Germania+One&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<Header />
<div class="container">
	{@render children()}
</div>
<Footer />
