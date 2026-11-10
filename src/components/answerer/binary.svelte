<script lang="ts">
    type BinaryProps = {
        cipherText?: string;
        onSolved?: () => void;
    };

    let { cipherText: initialCipherText = "", onSolved }: BinaryProps = $props();

    let cipherText = $state("");
    let userAnswer = $state("");

    $effect(() => {
        cipherText = initialCipherText;
        userAnswer = "";
    });

    const decodeBinary = (text: string) => {
        const bits = text.replace(/\s+/g, "");

        if (!/^[01]*$/.test(bits) || bits.length % 8 !== 0) return "";

        const bytes = new Uint8Array(bits.match(/.{8}/g)?.map((byte) => parseInt(byte, 2)) ?? []);
        return new TextDecoder().decode(bytes);
    };

    const expectedPlainText = $derived(decodeBinary(cipherText));
    const isCorrect = $derived(
        expectedPlainText.length > 0 &&
            userAnswer.trim().toLowerCase() === expectedPlainText.trim().toLowerCase(),
    );
    const isSolved = $derived(userAnswer.trim().length > 0 && isCorrect);

    $effect(() => {
        if (isSolved) onSolved?.();
    });
</script>

<section class="answerer-panel">
    <h2>Binary Solver</h2>

    <div class="answerer-flow">
        <div class="answerer-card">
            <span class="answerer-label">ENCODED MESSAGE (UTF-8 BINARY)</span>
            <p class="answerer-output answerer-encoded answerer-encoded--binary">{cipherText || "No binary message provided."}</p>
        </div>

        <div class="answerer-card">
            <label class="answerer-label" for="binary-answer">ENTER YOUR DECODED MESSAGE</label>
            <textarea
                class="answerer-input"
                id="binary-answer"
                bind:value={userAnswer}
                rows="3"
                placeholder="What does the binary say?"
                autocomplete="off"
                spellcheck="false"
            ></textarea>

            {#if userAnswer.trim().length > 0 && isCorrect}
                <p class="answerer-feedback answerer-correct">✓ Correct answer!</p>
            {/if}
        </div>
    </div>
</section>
