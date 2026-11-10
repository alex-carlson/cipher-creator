<script lang="ts">
	type SubstitutionProps = {
		key?: string;
		cipherText?: string;
		onSolved?: () => void;
	};

	let {
		key = "",
		cipherText: initialCipherText = "",
		onSolved,
	}: SubstitutionProps = $props();

	const alphabet = "abcdefghijklmnopqrstuvwxyz";

	let userKey = $state("");
	let cipherText = $state(initialCipherText);

	$effect(() => {
		cipherText = initialCipherText;
	});

	const buildCipherAlphabet = (keyValue: string) => {
		const keyChars: string[] = [];

		for (const char of keyValue.toLowerCase()) {
			if (alphabet.includes(char) && !keyChars.includes(char)) {
				keyChars.push(char);
			}
		}

		const remaining = [...alphabet].filter(
			(char) => !keyChars.includes(char),
		);

		return [...keyChars, ...remaining].join("");
	};

	const decodeWithKey = (text: string, keyValue: string) => {
		const cipherAlphabet = buildCipherAlphabet(keyValue);
		const lookup = new Map<string, string>();

		for (let index = 0; index < alphabet.length; index += 1) {
			const plain = alphabet[index];
			const cipher = cipherAlphabet[index];

			lookup.set(cipher, plain);
			lookup.set(cipher.toUpperCase(), plain.toUpperCase());
		}

		return [...text].map((char) => lookup.get(char) ?? char).join("");
	};

	const decodeText = $derived(decodeWithKey(cipherText, userKey));

	// Derive the expected plaintext using the correct key.
	const expectedPlainText = $derived(decodeWithKey(cipherText, key));

	const isCorrect = $derived(
		userKey.trim().toLowerCase() === key.trim().toLowerCase(),
	);

	const isDecodedCorrectly = $derived(
		decodeText.trim().toLowerCase() ===
			expectedPlainText.trim().toLowerCase(),
	);
	const isSolved = $derived(
		userKey.trim().length > 0 && (isCorrect || isDecodedCorrectly),
	);

	$effect(() => {
		if (isSolved) onSolved?.();
	});
</script>

<section class="answerer-panel">
	<h2>Substitution Solver</h2>

	<div class="answerer-flow">
		<div class="answerer-card">
			<span class="answerer-label">ENCODED MESSAGE</span>
			<p class="answerer-output answerer-encoded">{cipherText}</p>
		</div>

		<div class="answerer-card">
			<label class="answerer-label" for="substitution-key">ENTER YOUR KEY</label>
			<input
				class="answerer-input"
				id="substitution-key"
				bind:value={userKey}
				type="text"
				placeholder="Enter your key..."
				autocomplete="off"
				spellcheck="false"
			/>

			{#if userKey.length > 0}
				{#if isCorrect}
					<p class="answerer-feedback answerer-correct">✓ Correct key!</p>
				{:else if isDecodedCorrectly}
					<p class="answerer-feedback answerer-correct">✓ Close enough!</p>
				{/if}
			{/if}
		</div>

		<div class="answerer-card">
			<span class="answerer-label">DECODED MESSAGE</span>
			<p class="answerer-output answerer-decoded">
				{decodeText || "Your decoded message will appear here."}
			</p>
		</div>
	</div>
</section>
