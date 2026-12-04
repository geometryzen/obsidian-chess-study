import { nags_to_human } from '../../lib/NumericAnnotationGlyphs';

export function move_text(san: string, nags: number[]): string {
	if (Array.isArray(nags) && nags.length > 0) {
		return `${san} ${nags_to_human(nags)}`;
	} else {
		return san;
	}
}
