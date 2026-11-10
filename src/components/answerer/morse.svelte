<script lang="ts">
    type MorseProps = {
        cipherText?: string;
        onSolved?: () => void;
    };

    let { cipherText: initialCipherText = "", onSolved }: MorseProps = $props();

    let cipherText = $state(initialCipherText);
    let userAnswer = $state("");

    $effect(() => {
        cipherText = initialCipherText;
        userAnswer = "";
    });

    const morseAlphabet: Record<string, string> = {
        ".-": "a",
        "-...": "b",
        "-.-.": "c",
        "-..": "d",
        ".": "e",
        "..-.": "f",
        "--.": "g",
        "....": "h",
        "..": "i",
        ".---": "j",
        "-.-": "k",
        ".-..": "l",
        "--": "m",
        "-.": "n",
        "---": "o",
        ".--.": "p",
        "--.-": "q",
        ".-.": "r",
        "...": "s",
        "-": "t",
        "..-": "u",
        "...-": "v",
        ".--": "w",
        "-..-": "x",
        "-.--": "y",
        "--..": "z",

        "-----": "0",
        ".----": "1",
        "..---": "2",
        "...--": "3",
        "....-": "4",
        ".....": "5",
        "-....": "6",
        "--...": "7",
        "---..": "8",
        "----.": "9",

        ".-.-.-": ".",
        "--..--": ",",
        "..--..": "?",
        ".----.": "'",
        "-.-.--": "!",
        "-..-.": "/",
        "-.--.": "(",
        "-.--.-": ")",
        ".-...": "&",
        "---...": ":",
        "-.-.-.": ";",
        "-...-": "=",
        ".-.-.": "+",
        "-....-": "-",
        "..--.-": "_",
        ".-..-.": '"',
        "...-..-": "$",
        ".--.-.": "@",
    };

    const decodeMorse = (text: string) => {
        return text
            .trim()
            .split(/\s*\/\s*/)
            .map((word) =>
                word
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean)
                    .map((code) => morseAlphabet[code] ?? "?")
                    .join(""),
            )
            .join(" ");
    };

    const expectedPlainText = $derived(decodeMorse(cipherText));

    const isCorrect = $derived(
        userAnswer.trim().toLowerCase() ===
            expectedPlainText.trim().toLowerCase(),
    );
    const isSolved = $derived(userAnswer.trim().length > 0 && isCorrect);

    $effect(() => {
        if (isSolved) onSolved?.();
    });
</script>

<section class="answerer-panel">
    <h2>Morse Solver</h2>

    <div class="answerer-flow">
        <div class="answerer-card">
            <span class="answerer-label">ENCODED MESSAGE</span>
            <p class="answerer-output answerer-encoded">
                {cipherText || "No Morse code provided."}
            </p>
        </div>

        <div class="answerer-card">
            <label class="answerer-label" for="morse-answer">ENTER YOUR DECODED MESSAGE</label>
            <textarea
                class="answerer-input"
                id="morse-answer"
                bind:value={userAnswer}
                rows="3"
                placeholder="What does the Morse code say?"
                autocomplete="off"
                spellcheck="false"
            ></textarea>

            {#if userAnswer.trim().length > 0 && isCorrect}
                <p class="answerer-feedback answerer-correct">✓ Correct answer!</p>
            {/if}
        </div>

        <div class="answerer-card">
            <span class="answerer-label">DECODED MESSAGE</span>
            <p class="answerer-output answerer-decoded">
                {userAnswer || "Your decoded message will appear here."}
            </p>
        </div>
    </div>
</section>
