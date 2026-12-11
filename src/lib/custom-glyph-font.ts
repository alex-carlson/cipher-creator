import opentype from "opentype.js";

const { Font, Glyph: FontGlyph, Path } = opentype;

export type CustomGlyphFontGlyph = {
	char: string;
	dataUrl: string;
};

const createFontPath = async (glyph: CustomGlyphFontGlyph) => {
	const image = new Image();
	const imageLoaded = new Promise<void>((resolve, reject) => {
		image.onload = () => resolve();
		image.onerror = () =>
			reject(new Error(`Could not read the drawing for "${glyph.char}".`));
	});

	image.src = glyph.dataUrl;
	await imageLoaded;

	const canvas = document.createElement("canvas");
	canvas.width = image.naturalWidth;
	canvas.height = image.naturalHeight;

	const context = canvas.getContext("2d");
	if (!context) {
		throw new Error("Could not read a glyph drawing.");
	}

	context.drawImage(image, 0, 0);
	const { data, width, height } = context.getImageData(
		0,
		0,
		canvas.width,
		canvas.height,
	);
	const path = new Path();
	const scale = 1000 / Math.max(width, height);
	let contourCount = 0;

	for (let y = 0; y < height; y++) {
		let x = 0;

		while (x < width) {
			while (x < width && data[(y * width + x) * 4 + 3] < 128) {
				x++;
			}

			const start = x;

			while (x < width && data[(y * width + x) * 4 + 3] >= 128) {
				x++;
			}

			if (start === x) continue;

			contourCount++;
			if (contourCount > 16_383) {
				throw new Error(
					"A glyph is too detailed to export. Lower the canvas resolution and try again.",
				);
			}

			const left = start * scale;
			const right = x * scale;
			const top = 1000 - y * scale;
			const bottom = 1000 - (y + 1) * scale;

			path.moveTo(left, top);
			path.lineTo(right, top);
			path.lineTo(right, bottom);
			path.lineTo(left, bottom);
			path.closePath();
		}
	}

	return path;
};

export const downloadCustomGlyphFont = async (
	glyphs: readonly CustomGlyphFontGlyph[],
) => {
	const seenUnicodes = new Set([32]);
	const unicodeGlyphs = new Map([[32, 1]]);
	const ligatures: Array<{ sequence: number[]; glyphIndex: number }> = [];
	const seenLigatures = new Set<string>();
	const fontGlyphs = [
		new FontGlyph({
			name: ".notdef",
			advanceWidth: 1000,
			path: new Path(),
		}),
		new FontGlyph({
			name: "space",
			unicode: 32,
			advanceWidth: 500,
			path: new Path(),
		}),
	];

	for (const glyph of glyphs) {
		const char = glyph.char.trim();
		const characters = [...char];
		if (characters.length === 0) continue;

		if (characters.length > 1) {
			const sequence = [...char.toUpperCase()].map((character) =>
				character.codePointAt(0)!,
			);
			const key = sequence.join(",");
			if (seenLigatures.has(key)) continue;

			seenLigatures.add(key);
			const glyphIndex = fontGlyphs.length;
			fontGlyphs.push(
				new FontGlyph({
					name: `ligature-${glyphIndex}`,
					advanceWidth: 1000,
					path: await createFontPath({ ...glyph, char }),
				}),
			);
			ligatures.push({ sequence, glyphIndex });
			continue;
		}

		const unicodeCandidates = [characters[0].codePointAt(0)];
		const uppercase = characters[0].toUpperCase();
		if ([...uppercase].length === 1) {
			unicodeCandidates.push(uppercase.codePointAt(0));
		}

		const unicodes = [...new Set(unicodeCandidates)].filter(
			(codepoint): codepoint is number =>
				codepoint !== undefined && !seenUnicodes.has(codepoint),
		);

		if (unicodes.length === 0) continue;
		unicodes.forEach((codepoint) => seenUnicodes.add(codepoint));

		const glyphIndex = fontGlyphs.length;
		fontGlyphs.push(
			new FontGlyph({
				name: `glyph-${unicodes[0]}`,
				unicodes,
				advanceWidth: 1000,
				path: await createFontPath({ ...glyph, char }),
			}),
		);
		unicodes.forEach((codepoint) => unicodeGlyphs.set(codepoint, glyphIndex));
	}

	if (fontGlyphs.length === 2) {
		throw new Error("Add at least one custom glyph before downloading.");
	}

	for (const { sequence } of ligatures) {
		for (const codepoint of sequence) {
			if (unicodeGlyphs.has(codepoint)) continue;

			const componentIndex = fontGlyphs.length;
			fontGlyphs.push(
				new FontGlyph({
					name: `component-${codepoint}`,
					unicode: codepoint,
					advanceWidth: 1000,
					path: new Path(),
				}),
			);
			unicodeGlyphs.set(codepoint, componentIndex);
		}
	}

	const font = new Font({
		familyName: "Custom Glyph",
		styleName: "Regular",
		unitsPerEm: 1000,
		ascender: 1000,
		descender: 0,
		glyphs: fontGlyphs,
	});

	for (const { sequence, glyphIndex } of ligatures) {
		const components = sequence.map((codepoint) => unicodeGlyphs.get(codepoint)!);
		const substitution = font.substitution as unknown as {
			addLigature(
				feature: string,
				ligature: { sub: number[]; by: number },
				script?: string,
				language?: string,
			): void;
		};
		substitution.addLigature(
			"liga",
			{ sub: components, by: glyphIndex },
			"DFLT",
			"dflt",
		);
	}

	const fontUrl = URL.createObjectURL(
		new Blob([font.toArrayBuffer()], { type: "font/ttf" }),
	);
	const link = document.createElement("a");
	link.href = fontUrl;
	link.download = "custom-glyph-font.ttf";
	link.click();
	window.setTimeout(() => URL.revokeObjectURL(fontUrl), 1000);
};
