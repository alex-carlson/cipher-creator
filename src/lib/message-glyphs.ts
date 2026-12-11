export type MessageGlyph = {
    id: number;
    char: string;
    dataUrl: string;
};

export function syncMessageGlyphs(
    message: string,
    glyphs: MessageGlyph[],
    nextId: () => number,
): MessageGlyph[] {
    const messageChars = [...message.toLowerCase()];
    const messageDigits = new Set(
        messageChars.filter((char) => /^[0-9]$/.test(char)),
    );
    const configuredSymbols = glyphs
        .map((glyph) => glyph.char.trim().toLowerCase())
        .filter((symbol) => [...symbol].length > 0)
        .sort((left, right) => [...right].length - [...left].length);
    const requiredChars = new Set<string>();

    for (let index = 0; index < messageChars.length; ) {
        const match = configuredSymbols.find((symbol) =>
            messageChars.slice(index, index + [...symbol].length).join("") ===
            symbol,
        );
        if (match) {
            index += [...match].length;
            continue;
        }

        const char = messageChars[index];
        if (!/\s/u.test(char)) requiredChars.add(char);
        index++;
    }

    const retained = glyphs.filter((glyph) => {
        const char = glyph.char.trim().toLowerCase();
        return !/^[0-9]$/.test(char) || messageDigits.has(char);
    });
    const existingChars = new Set(
        retained.map((glyph) => glyph.char.trim().toLowerCase()),
    );
    const missingChars = [...requiredChars].filter((char) => !existingChars.has(char));

    if (retained.length === glyphs.length && missingChars.length === 0) return glyphs;

    return [
        ...retained,
        ...missingChars.map((char) => ({ id: nextId(), char, dataUrl: "" })),
    ];
}
