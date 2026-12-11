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

export { getCipherComplexity };