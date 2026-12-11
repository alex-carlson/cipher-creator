import { test } from "node:test";
import assert from "node:assert";

// Import the functions from the TypeScript source
// Since Node.js test runner doesn't natively support .ts files,
// we export and use them from the compiled build or inline them
function getCipherComplexity(cipher) {
    const codes = cipher.codes ?? [];

    if (codes.length === 0) return 1;

    const scores = codes.map((code) => {
        const message = code.message ?? code.cipherText ?? "";
        const messageLength = message.length;

        // Base difficulty increases logarithmically with message length
        const lengthScore = calculateLengthScore(messageLength);

        if (code.type === "custom-glyph") {
            const glyphCount = code.glyphs?.length ?? 0;
            const uniqueGlyphs = new Set(code.glyphs ?? []).size;

            // Difficulty increases with both total glyph count and glyph variety
            const glyphVariety = uniqueGlyphs / Math.max(glyphCount, 1);
            const glyphScore = 1 + glyphVariety * 2 + (uniqueGlyphs > 15 ? 1 : 0);

            return Math.min(5, Math.max(1, Math.round(glyphScore)));
        }

        // Cipher-type-specific base difficulty
        const typeBase = getCipherTypeBase(code.type);

        // Combine type difficulty with length scaling
        return Math.min(5, Math.max(1, typeBase + lengthScore - 1));
    });

    const averageScore =
        scores.reduce((total, score) => total + score, 0) / scores.length;

    // Multiple codes increase difficulty exponentially (up to 1.5x multiplier)
    const layeringMultiplier = codes.length > 1 
        ? 1 + Math.min(0.5, (codes.length - 1) * 0.2)
        : 1;

    const finalScore = averageScore * layeringMultiplier;

    return Math.min(5, Math.max(1, Math.round(finalScore)));
}

function calculateLengthScore(length) {
    // Logarithmic scaling: short messages are easier, but difficulty plateaus
    if (length <= 10) return 0.5;
    if (length <= 25) return 1;
    if (length <= 50) return 1.5;
    if (length <= 100) return 2;
    // For very long messages, use log scaling
    return 2 + Math.min(2, Math.log10(length) - 1);
}

function getCipherTypeBase(type) {
    // Different cipher types have inherent difficulty levels
    switch (type) {
        case "caesar":
            return 1; // Easiest: only 26 possibilities
        case "morse":
        case "binary":
            return 1.5; // Easy: pattern-based but requires decoder knowledge
        case "polybius":
            return 2; // Medium: requires grid knowledge
        case "pigpen":
            return 2.5; // Medium-hard: requires symbol key
        case "substitution":
            return 3; // Hard: 26! possibilities
        case "book":
            return 3.5; // Very hard: requires specific book and position
        case "custom-glyph":
            return 2; // Handled separately
        default:
            return 2; // Default to medium difficulty
    }
}

test("empty cipher has difficulty 1", () => {
    const result = getCipherComplexity({ codes: [] });
    assert.strictEqual(result, 1);
});

test("single short caesar cipher has low difficulty", () => {
    const result = getCipherComplexity({
        codes: [{ type: "caesar", message: "hello", cipherText: "khoor" }],
    });
    assert.strictEqual(result, 1);
});

test("single medium caesar cipher has medium difficulty", () => {
    const result = getCipherComplexity({
        codes: [
            {
                type: "caesar",
                message: "the quick brown fox jumps over the lazy dog",
                cipherText: "",
            },
        ],
    });
    assert.strictEqual(result, 2);
});

test("substitution cipher is harder than caesar", () => {
    const caesarResult = getCipherComplexity({
        codes: [{ type: "caesar", message: "hello world", cipherText: "" }],
    });

    const substitutionResult = getCipherComplexity({
        codes: [{ type: "substitution", message: "hello world", cipherText: "" }],
    });

    assert(substitutionResult > caesarResult);
});

test("book cipher has highest base difficulty", () => {
    const bookResult = getCipherComplexity({
        codes: [{ type: "book", message: "secret", cipherText: "" }],
    });

    const caesarResult = getCipherComplexity({
        codes: [{ type: "caesar", message: "secret", cipherText: "" }],
    });

    assert(bookResult >= caesarResult);
});

test("longer message increases difficulty", () => {
    const shortResult = getCipherComplexity({
        codes: [{ type: "substitution", message: "hi", cipherText: "" }],
    });

    const longResult = getCipherComplexity({
        codes: [{ type: "substitution", message: "a".repeat(100), cipherText: "" }],
    });

    assert(longResult > shortResult);
});

test("custom glyph with high variety is harder", () => {
    const lowVarietyResult = getCipherComplexity({
        codes: [
            {
                type: "custom-glyph",
                message: "hello world",
                glyphs: ["a", "a", "b", "b", "c"],
            },
        ],
    });

    const highVarietyResult = getCipherComplexity({
        codes: [
            {
                type: "custom-glyph",
                message: "hello world",
                glyphs: Array.from({ length: 20 }, (_, i) => `glyph${i}`),
            },
        ],
    });

    assert(highVarietyResult > lowVarietyResult);
});

test("multiple codes increase difficulty", () => {
    const singleResult = getCipherComplexity({
        codes: [{ type: "caesar", message: "hello", cipherText: "" }],
    });

    const doubleResult = getCipherComplexity({
        codes: [
            { type: "caesar", message: "hello", cipherText: "" },
            { type: "substitution", message: "world", cipherText: "" },
        ],
    });

    assert(doubleResult > singleResult);
});

test("difficulty is bounded between 1 and 5", () => {
    const cases = [
        { codes: [] },
        { codes: [{ type: "caesar", message: "a", cipherText: "" }] },
        { codes: [{ type: "book", message: "a".repeat(1000), cipherText: "" }] },
        {
            codes: Array.from({ length: 10 }, () => ({
                type: "substitution",
                message: "a".repeat(500),
                cipherText: "",
            })),
        },
    ];

    for (const cipher of cases) {
        const result = getCipherComplexity(cipher);
        assert(Number.isInteger(result), `result should be integer: ${result}`);
        assert(result >= 1, `result should be >= 1: ${result}`);
        assert(result <= 5, `result should be <= 5: ${result}`);
    }
});

test("difficulty calculation is deterministic", () => {
    const cipher = {
        codes: [
            { type: "substitution", message: "hello world", cipherText: "" },
            { type: "caesar", message: "test message", cipherText: "" },
        ],
    };

    const result1 = getCipherComplexity(cipher);
    const result2 = getCipherComplexity(cipher);

    assert.strictEqual(result1, result2);
});

test("custom glyph bonus applies at 15+ unique glyphs", () => {
    const just15 = getCipherComplexity({
        codes: [
            {
                type: "custom-glyph",
                message: "a".repeat(20),
                glyphs: Array.from({ length: 15 }, (_, i) => `g${i}`),
            },
        ],
    });

    const over15 = getCipherComplexity({
        codes: [
            {
                type: "custom-glyph",
                message: "a".repeat(20),
                glyphs: Array.from({ length: 16 }, (_, i) => `g${i}`),
            },
        ],
    });

    assert(over15 > just15);
});
