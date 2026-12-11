<script lang="ts">
    import { decodePigpen, normalizePigpenKey, pigpenAlphabet } from "$lib/pigpen";
    import PigpenKey from "../pigpen-key.svelte";
    import PigpenMessage from "../pigpen-message.svelte";

    let {
        cipherText = "",
        key = "",
        onSolved,
    }: {
        cipherText?: string;
        key?: string;
        onSolved?: () => void;
    } = $props();

    let userKey = $state("");
    const alphabet = $derived(pigpenAlphabet(userKey));
    const decodedText = $derived(decodePigpen(cipherText, userKey));
    const expectedPlainText = $derived(decodePigpen(cipherText, key));
    const validKey = $derived(normalizePigpenKey(key).length > 0);
    const isSolved = $derived(
        validKey && normalizePigpenKey(userKey).length > 0 && /[a-z]/i.test(cipherText) &&
            decodedText.toLowerCase() === expectedPlainText.toLowerCase(),
    );

    $effect(() => {
        cipherText;
        key;
        userKey = "";
    });

    $effect(() => {
        if (isSolved) onSolved?.();
    });
</script>

<section class="answerer-panel">
    <h2>Pigpen Solver</h2>
    <div class="answerer-flow">
        <div class="answerer-card">
            <span class="answerer-label">ENCODED MESSAGE</span>
            {#if cipherText}
                <PigpenMessage {cipherText} />
            {:else}
                <p class="answerer-output">No Pigpen message provided.</p>
            {/if}
        </div>
        <div class="answerer-card">
            <label class="answerer-label answerer-label--wrapped">
                ENTER THE KEYWORD
                <input class="answerer-input" bind:value={userKey} type="text" placeholder="Guess the keyword..." autocomplete="off" spellcheck="false" />
            </label>
            {#if !validKey}
                <p class="answerer-feedback answerer-error" role="alert">This cipher has an invalid or missing keyword.</p>
            {:else if isSolved}
                <p class="answerer-feedback answerer-correct" role="status">✓ Decoded correctly!</p>
            {/if}
        </div>
        <div class="answerer-card">
            <span class="answerer-label">DECODED MESSAGE</span>
            <p class="answerer-output answerer-decoded">{decodedText || "The decoded message will appear here."}</p>
        </div>
        <div class="answerer-card">
            <span class="answerer-label">YOUR PIGPEN SYMBOL KEY</span>
            <PigpenKey {alphabet} />
        </div>
    </div>
</section>
