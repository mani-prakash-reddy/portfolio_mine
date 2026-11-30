// Blog category colours are blended toward steel so they read as a tint on metal,
// not as neon accents fighting the theme. (Cover images keep their full colour in link previews.)
const STEEL = [169, 179, 192];

export function muteHex(hex, amount = 0.58) {
	const m = /^#?([0-9a-f]{6})$/i.exec(hex);
	if (!m) return hex;
	const n = parseInt(m[1], 16);
	const mix = (c, s) => Math.round(c * (1 - amount) + s * amount);
	const r = mix((n >> 16) & 255, STEEL[0]);
	const g = mix((n >> 8) & 255, STEEL[1]);
	const b = mix(n & 255, STEEL[2]);
	return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export const muteColors = (map) => Object.fromEntries(Object.entries(map).map(([k, v]) => [k, muteHex(v)]));
