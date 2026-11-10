<script lang="ts">
    type PolybiusProps = {
        key?: string;
        cipherText?: string;
        onSolved?: () => void;
    };

    let {
        key = "",
        cipherText: initialCipherText = "",
        onSolved,
    }: PolybiusProps = $props();

    // 5x5 Polybius base alphabet (omitting j, which maps to i)
    const alphabet = "abcdefghiklmnopqrstuvwxyz";

    let userKey = $state("");
    let cipherText = $state(initialCipherText);

    $effect(() => {
        cipherText = initialCipherText;
    });

    // Normalize key input variants
    const normalizeKey = (val: string) => {
        return val.toLowerCase().replace(/j/g, "i").replace(/[^a-z]/g, "");
    };

    // Generate the 25-character grid string for any given key sequence
    const buildGridString = (keyValue: string) => {
        const cleanKey = normalizeKey(keyValue);
        const uniqueKeyChars: string[] = [];

        for (const char of cleanKey) {
            if (!uniqueKeyChars.includes(char)) {
                uniqueKeyChars.push(char);
            }
        }

        const remaining = [...alphabet].filter(
            (char) => !uniqueKeyChars.includes(char),
        );

        return [...uniqueKeyChars, ...remaining].join("");
    };

    // Decode coordinate pairs back into plaintext using a grid layout
    const decodeWithKey = (text: string, keyValue: string) => {
        const gridString = buildGridString(keyValue);
		
        // Map "RowColumn" index string back to character value
        const lookup = new Map<string, string>();
        for (let i = 0; i < gridString.length; i++) {
            const row = Math.floor(i / 5) + 1;
            const col = (i % 5) + 1;
            lookup.set(`${row}${col}`, gridString[i]);
        }

        let result = "";
        let i = 0;

        while (i < text.length) {
            // Pull characters out sequentially to check for digit pairings
            const char1 = text[i];
            const char2 = text[i + 1];

            if (/[1-5]/.test(char1) && char2 && /[1-5]/.test(char2)) {
                const coordPair = char1 + char2;
                result += lookup.get(coordPair) ?? coordPair;
                i += 2; // Jump by two for valid cipher pairs
            } else {
                result += char1;
                i += 1; // Preserve spacings/non-numeric characters
            }
        }

        return result;
    };

    // Dynamic reactive parameters for validation checks
    const currentGridString = $derived(buildGridString(userKey));
    const decodeText = $derived(decodeWithKey(cipherText, userKey));
    const expectedPlainText = $derived(decodeWithKey(cipherText, key));

    const isCorrect = $derived(
        normalizeKey(userKey) === normalizeKey(key)
    );

    const isDecodedCorrectly = $derived(
        decodeText.trim().toLowerCase() === expectedPlainText.trim().toLowerCase()
    );
    const isSolved = $derived(
        userKey.trim().length > 0 && (isCorrect || isDecodedCorrectly),
    );

    $effect(() => {
        if (isSolved) onSolved?.();
    });
</script>

<section class="answerer-panel">
    <h2>Polybius Square Solver</h2>

    <div class="layout-wrapper">
        <!-- Main Conversion Workspace Loop -->
        <div class="answerer-flow">
            <div class="answerer-card">
                <span class="answerer-label">ENCODED MESSAGE (COORDINATES)</span>
                <p class="answerer-output answerer-encoded answerer-encoded--coordinates">{cipherText}</p>
            </div>

            <div class="answerer-card">
                <span class="answerer-label">DECODED MESSAGE OUTPUT</span>
                <p class="answerer-output answerer-decoded">
                    {decodeText || "The plaintext message transforms here..."}
                </p>
            </div>
        </div>

        <!-- Interactive Structural 5x5 Matrix Block Blueprint -->
        <div class="answerer-card">
            <span class="answerer-label">ACTIVE 5x5 DECRYPTION BLUEPRINT</span>
            <div class="polybius-grid-wrapper">
                <div class="grid-label index-corner"></div>
                {#each [1, 2, 3, 4, 5] as colNum}
                    <div class="grid-label col-header">{colNum}</div>
                {/each}

                {#each Array(5) as _, rowIndex}
                    <div class="grid-label row-header">{rowIndex + 1}</div>
                    {#each Array(5) as _, colIndex}
                        {@const charIndex = rowIndex * 5 + colIndex}
                        {@const currentChar = currentGridString[charIndex]}
                        {@const isKeyChar = normalizeKey(userKey).includes(currentChar)}
						
                        <div class="grid-cell" class:key-member={isKeyChar && userKey.length > 0}>
                            <span class="letter">
                                {currentChar === 'i' ? 'I/J' : currentChar?.toUpperCase()}
                            </span>
                            <span class="coord-tag">{rowIndex + 1}{colIndex + 1}</span>
                        </div>
                    {/each}
                {/each}
            </div>
            <div class="keyword-form">
                <label class="answerer-label" for="polybius-key">ENTER THE GRID KEYWORD</label>
                <input
                    class="answerer-input"
                    id="polybius-key"
                    bind:value={userKey}
                    type="text"
                    placeholder="Guess the secret keyword..."
                    autocomplete="off"
                    spellcheck="false"
                />

                {#if userKey.length > 0}
                    {#if isCorrect}
                        <p class="answerer-feedback answerer-correct">✓ Perfect match! Excellent cryptographic analysis!</p>
                    {:else if isDecodedCorrectly}
                        <p class="answerer-feedback answerer-correct">✓ Decoded correctly! (Keys share matching visual layouts).</p>
                    {/if}
                {/if}
            </div>
        </div>
    </div>
</section>

<style>
    .layout-wrapper {
        display: grid;
        grid-template-columns: 1fr;
        gap: 0.75rem;
    }

    @media (min-width: 768px) {
        .layout-wrapper {
            grid-template-columns: 1.2fr 0.8fr;
        }
    }

    .keyword-form {
        width: min(100%, 32rem);
        margin-inline: auto;
        margin-top: 1rem;
    }

    .keyword-form .answerer-input {
        margin-top: 0;
    }

    /* Matrix Grid Framework Styles */
    .polybius-grid-wrapper {
        display: grid;
        grid-template-columns: 1.5rem repeat(5, 1fr);
        gap: 4px;
        background: #111314;
        padding: 8px;
        border-radius: 8px;
        aspect-ratio: 1;
    }

    .grid-label {
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        color: #64748b;
        font-size: 0.8rem;
    }

    .grid-cell {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: #2a2e30;
        border-radius: 4px;
        border: 1px solid #3a3f42;
        font-weight: 700;
        color: #e2e8f0;
    }

    .key-member {
        background: #0c4a6e;
        border-color: #0284c7;
        color: #38bdf8;
    }

    .grid-cell .letter {
        font-size: 1rem;
    }

    .coord-tag {
        position: absolute;
        bottom: 2px;
        right: 3px;
        font-size: 0.55rem;
        color: #64748b;
        font-weight: 400;
    }

</style>
