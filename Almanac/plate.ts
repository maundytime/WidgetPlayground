export type Mark = {w: number; svg: string};
export type PrintAssets = {marks: Record<string, Record<string, Mark>>};

// Eight bands separated by 2U, with 4U at each paper edge.
export const heights = [2, 4, 1, 16, 4, 1, 1, 1];
export const margin = 4;
export const space = 2;
export const units = 2 * margin + heights.reduce((sum, h) => sum + h, 0) + (heights.length - 1) * space;
const referenceU = 550 / units;

// Ink height and downward shift from a centred SwiftUI Text line, in em.
// Measured with the default Simplified Chinese font on iOS 27.2 (测量苹方.swift).
// Keep one baseline and one size per role, independent of the day's words.
function typeStyle(height: number, text: [number, number], display: [number, number], weight: 'heavy' | 'bold' = 'bold', limit = Infinity) {
	const large = Math.min(limit, height / display[0]) >= 20;
	const [ink, shift] = large ? display : text;
	const size = Math.min(limit, height / ink);
	return {size, weight, dy: -size * shift};
}

export function grid(size: Size) {
	const u = size.height / units;
	const column = size.width / 360;
	const scale = Math.min(column, u / referenceU);
	let top = margin;
	const centers = heights.map(h => {
		const center = (top + h / 2) * u;
		top += h + space;
		return center;
	});

	// The narrowest page must still fit seven full-width glyphs and two gaps.
	const captionLimit = (94 - 2 * 4) * column / 7;
	const fonts = {
		month: typeStyle(2 * u, [0.89535, 0.01357], [0.86591, 0.02378], 'heavy'),
		head: typeStyle(2 * u, [0.893, -0.00159], [0.86372, 0.00954]),
		week: typeStyle(4 * u, [0.90481, 0.00766], [0.87446, 0.02103]),
		caption: typeStyle(u, [0.91602, 0.01083], [0.88565, 0.0159], 'bold', captionLimit),
	};

	// Use a single setting for all 31 days. The widest pair is 212 pt
	// in the reference layout. Keep at least 24 pt per side at that scale.
	const numberScale = Math.min(u / referenceU, size.width / (212 + 2 * 24));
	const numberSize = 194.592 * numberScale;
	const numberY = centers[3] - (15.86 - referenceU) * numberScale;
	return {size, u, column, scale, centers, fonts, numberSize, numberY};
}

const f = (v: number) => Math.round(v * 10000) / 10000;

export function moon(lit: number, waning = false): Mark {
	const k = f(6 * Math.abs(2 * lit - 1));
	const shade = lit === 1 ? '' : '<path fill="@ink" d="M0 -6A6 6 0 0 0 0 6A' + k + ' 6 0 0 ' + (lit < 0.5 ? 0 : 1) + ' 0 -6Z"/>';
	const ring = '<circle cx="0" cy="0" r="6.25" fill="none" stroke="@ink" stroke-width="1.36"/>';
	return {w: 13.86, svg: ring + (waning ? '<g transform="scale(-1 1)">' + shade + '</g>' : shade)};
}

export function iconSvg(mark: Mark, color: string) {
	// Extra room around the stroke prevents the vector renderer from clipping it.
	const w = mark.w + 1;
	return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (-w / 2) + ' -11 ' + w + ' 22">'
		+ '<g fill="' + color + '">' + mark.svg.split('@ink').join(color) + '</g></svg>';
}

export function brackets(layout: ReturnType<typeof grid>, color: string) {
	const {u, column, scale} = layout;
	const h = 4 * u;
	function side(x: number, direction: number) {
		const s = direction * scale;
		return 'M' + f(x - 0.15 * s) + ' 0q' + f(-11.2 * s) + ' ' + f(h / 2) + ' 0 ' + f(h)
			+ 'h' + f(1.8 * s) + 'q' + f(-8.8 * s) + ' ' + f(-h / 2) + ' 0 ' + f(-h) + 'Z';
	}
	return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + f(112 * column) + ' ' + f(h)
		+ '"><path fill="' + color + '" d="' + side(6 * column, 1) + side(106 * column, -1) + '"/></svg>';
}

// Only choose line breaks here. Native stacks lay out the actual words.
export function lines(words: string[], layout: ReturnType<typeof grid>): string[][] {
	const {column, fonts} = layout;
	const chars = (items: string[]) => items.join('').length;
	const fits = (items: string[]) => chars(items) * fonts.caption.size + 4 * column * (items.length - 1) <= 94 * column + 1e-6;
	const list = [...words];
	while (list.length > 1) {
		const n = chars(list);
		if (n <= 4 || (list.length === 3 && n === 6)) return [list];
		let best = Infinity;
		let split = 0;
		for (let i = 1; i < list.length; i++) {
			const a = list.slice(0, i);
			const b = list.slice(i);
			if (!fits(a) || !fits(b)) continue;
			const score = Math.abs(chars(a) - chars(b)) + (chars(b) > chars(a) ? 0.1 : 0);
			if (score < best) {
				split = i;
				best = score;
			}
		}
		if (split) return [list.slice(0, split), list.slice(split)];
		list.pop();
	}
	return [list];
}
