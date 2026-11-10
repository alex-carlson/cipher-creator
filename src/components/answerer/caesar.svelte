<script lang="ts">
    import { CAESAR_ALPHABET, normalizeCaesarShift, shiftCaesar } from "$lib/caesar";
    import CaesarShift from "../caesar-shift.svelte";

    let {
        cipherText = "",
        shift: expectedShift,
        onSolved,
    }: {
        cipherText?: string;
        shift?: number;
        onSolved?: () => void;
    } = $props();

    let shift = $state(0);
    let feedback = $state<"correct" | "incorrect" | "">("");
    const validShift = $derived(
        typeof expectedShift === "number" && Number.isInteger(expectedShift),
    );
    const decodedText = $derived(shiftCaesar(cipherText, -shift));
    const cipherAlphabet = $derived(shiftCaesar(CAESAR_ALPHABET, shift));

    $effect(() => {
        cipherText;
        expectedShift;
        shift = 0;
        feedback = "";
    });

    const checkShift = () => {
        if (!validShift || expectedShift === undefined || !cipherText.trim()) return;

        if (shift === normalizeCaesarShift(expectedShift)) {
            feedback = "correct";
            onSolved?.();
        } else {
            feedback = "incorrect";
        }
    };
</script>

<section class="answerer-panel">
    <h2>Caesar Solver</h2>
    <div class="answerer-flow">
        <div class="answerer-card">
            <span class="answerer-label">ENCODED MESSAGE</span>
            <p class="answerer-output answerer-encoded">{cipherText || "No Caesar message provided."}</p>
        </div>

        <div class="answerer-card">
            <p>Adjust the encryption shift to decode the message.</p>
            <CaesarShift bind:shift onChange={() => feedback = ""} />
            <div class="alphabet">
                <span>Plain: {CAESAR_ALPHABET}</span>
                <span>Cipher: {cipherAlphabet}</span>
            </div>
            <button type="button" onclick={checkShift} disabled={!validShift || !cipherText.trim()}>
                Check shift
            </button>
            {#if !validShift}
                <p class="answerer-feedback answerer-error" role="alert">This cipher has an invalid or missing shift.</p>
            {:else if feedback === "correct"}
                <p class="answerer-feedback answerer-correct" role="status">✓ Correct shift!</p>
            {:else if feedback === "incorrect"}
                <p class="answerer-feedback answerer-error" role="status">Not quite. Try another shift.</p>
            {/if}
        </div>

        <div class="answerer-card">
            <span class="answerer-label">DECODED MESSAGE</span>
            <p class="answerer-output answerer-decoded">{decodedText || "Your decoded message will appear here."}</p>
        </div>
    </div>
</section>

<style>
    .alphabet {
        display: flex;
        flex-direction: column;
        margin: 1rem 0;
        overflow-wrap: anywhere;
        white-space: pre-wrap;
        font-family: monospace;
    }
</style>
