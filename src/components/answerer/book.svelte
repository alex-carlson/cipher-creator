<script lang="ts">
    import { decodeBook } from "$lib/book";

    let {
        key = "",
        cipherText = "",
        onSolved,
    }: {
        key?: string;
        cipherText?: string;
        onSolved?: () => void;
    } = $props();

    let userAnswer = $state("");
    const result = $derived(decodeBook(key, cipherText));
    const normalize = (value: string) => value.trim().replace(/\s+/gu, " ").toLowerCase();
    const isSolved = $derived(
        result.ok && normalize(userAnswer).length > 0 &&
            normalize(userAnswer) === normalize(result.value),
    );

    $effect(() => {
        key;
        cipherText;
        userAnswer = "";
    });

    $effect(() => {
        if (isSolved) onSolved?.();
    });
</script>

<section class="answerer-panel">
    <h2>Book Cipher Solver</h2>
    <div class="answerer-flow">
        <div class="answerer-card">
            <span class="answerer-label">ENCODED COORDINATES</span>
            <pre class="answerer-output answerer-encoded">{cipherText || "No coordinates provided."}</pre>
        </div>
        <div class="answerer-card">
            <label class="answerer-label answerer-label--wrapped">
                ENTER YOUR DECODED MESSAGE
                <textarea class="answerer-input" bind:value={userAnswer} rows="3" placeholder="What does the book cipher say?" autocomplete="off" spellcheck="false"></textarea>
            </label>
            {#if !result.ok}
                <p class="answerer-feedback answerer-error" role="alert">{result.error}</p>
            {:else if isSolved}
                <p class="answerer-feedback answerer-correct" role="status">✓ Correct answer!</p>
            {/if}
        </div>
    </div>
</section>
