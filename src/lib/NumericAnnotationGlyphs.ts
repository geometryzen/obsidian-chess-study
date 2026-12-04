import { is_shallow_arrays_equal } from './lang/is_shallow_arrays_equal';

export const NAG_null = 0;
/**
 * Good move: !
 */
export const NAG_xclam = 1;
/**
 * Poor move: ? (Mistake)
 */
export const NAG_qmark = 2;
/**
 * Excellent move: !! (Brilliant)
 */
export const NAG_xclam_xclam = 3;
/**
 * Blunder: ??
 */
export const NAG_qmark_qmark = 4;
/**
 * Interesting move: !?
 */
export const NAG_xclam_qmark = 5;
/**
 * Dubious move: ?! (Inaccuracy)
 */
export const NAG_qmark_xclam = 6;

export const NAG_drawish_position = 10;
export const NAG_equal_chances_quiet_position = 11;
export const NAG_equal_chances_active_position = 12;
export const NAG_unclear_position = 13;
export const NAG_white_has_a_slight_advantage = 14;
export const NAG_black_has_a_slight_advantage = 15;
export const NAG_white_has_a_moderate_advantage = 16;
export const NAG_black_has_a_moderate_advantage = 17;
export const NAG_white_has_a_decisive_advantage = 18;
export const NAG_black_has_a_decisive_advantage = 19;
export const NAG_white_has_a_crushing_advantage = 20;
export const NAG_black_has_a_crushing_advantage = 21;

const move_annotation_nags: number[] = [
	NAG_xclam_xclam,
	NAG_xclam,
	NAG_xclam_qmark,
	NAG_qmark_xclam,
	NAG_qmark,
	NAG_qmark_qmark,
];
/*
const position_evaluation_nags: number[] = [
	NAG_very_good_move,
	NAG_good_move,
	NAG_speculative_move,
	NAG_questionable_move,
	NAG_poor_move,
	NAG_very_poor_move,
];
*/

export function nags_to_dollars(nags: number[]): string {
	if (Array.isArray(nags)) {
		return nags
			.map((nag) => {
				return `$${nag}`;
			})
			.join(' ');
	} else {
		return '';
	}
}

/**
 * These decodes are only used in the user interface, so it does not matter if tey are not normative.
 */
export function nag_to_human(nag: number): string {
	switch (nag) {
		case NAG_xclam:
			return '!';
		case NAG_qmark:
			return '?';
		case NAG_xclam_xclam:
			return '!!';
		case NAG_qmark_qmark:
			return '??';
		case NAG_xclam_qmark:
			return '!?';
		case NAG_qmark_xclam:
			return '?!';
		case NAG_drawish_position:
			return '=';
		case NAG_equal_chances_quiet_position:
			return '=';
		case NAG_equal_chances_active_position:
			return '=';
		case NAG_white_has_a_slight_advantage:
			return '⩲';
		case NAG_white_has_a_moderate_advantage:
			return '±';
		case NAG_white_has_a_decisive_advantage:
			return '+−';
		case NAG_white_has_a_crushing_advantage:
			return 'White has a crushing advantage.';
		case NAG_black_has_a_slight_advantage:
			return '⩱';
		case NAG_black_has_a_moderate_advantage:
			return '∓';
		case NAG_black_has_a_decisive_advantage:
			return '−+';
		case NAG_black_has_a_crushing_advantage:
			return 'Black has a crushing advantage.';
		case NAG_unclear_position:
			return '∞';
		default:
			// NAG_null
			return '';
	}
}

export function nags_to_human(nags: number[]): string {
	if (Array.isArray(nags)) {
		return nags.map(nag_to_human).join(' ');
	} else {
		return '';
	}
}

export function remove_nag(nags: number[], target: number): number[] {
	if (contains_nag(nags, target)) {
		return nags.filter((nag) => {
			return nag !== target;
		});
	} else {
		return [...nags];
	}
}

export function remove_move_annotations(nags: number[]): number[] {
	return remove_nags(nags, [
		NAG_xclam,
		NAG_qmark,
		NAG_xclam_xclam,
		NAG_qmark_qmark,
		NAG_xclam_qmark,
		NAG_qmark_xclam,
	]);
}

export function remove_nags(nags: number[], excludes: number[]): number[] {
	return nags.filter((nag) => {
		return !contains_nag(excludes, nag);
	});
}

export function ensure_nag(nags: number[], target: number): number[] {
	if (contains_nag(nags, target)) {
		return nags;
	} else {
		const rs = nags.map((nag) => nag);
		rs.push(target);
		rs.sort((a, b) => a - b);
		return rs;
	}
}

export function contains_nag(nags: number[], target: number): boolean {
	if (Array.isArray(nags)) {
		return nags.indexOf(target) !== -1;
	} else {
		return false;
	}
}

export function increase_move_evaluation(nags: number[]): number[] {
	if (contains_nag(nags, NAG_xclam_xclam)) {
		return nags;
	} else if (contains_nag(nags, NAG_xclam)) {
		return ensure_nag(remove_nag(nags, NAG_xclam), NAG_xclam_xclam);
	} else if (contains_nag(nags, NAG_xclam_qmark)) {
		return ensure_nag(remove_nag(nags, NAG_xclam_qmark), NAG_xclam);
	} else if (contains_nag(nags, NAG_qmark_xclam)) {
		return remove_nag(nags, NAG_qmark_xclam);
	} else if (contains_nag(nags, NAG_qmark)) {
		return ensure_nag(remove_nag(nags, NAG_qmark), NAG_qmark_xclam);
	} else if (contains_nag(nags, NAG_qmark_qmark)) {
		return ensure_nag(remove_nag(nags, NAG_qmark_qmark), NAG_qmark);
	} else {
		return ensure_nag(nags, NAG_xclam_qmark);
	}
}

export function decrease_move_evaluation(nags: number[]): number[] {
	if (contains_nag(nags, NAG_qmark_qmark)) {
		return nags;
	} else if (contains_nag(nags, NAG_qmark)) {
		return ensure_nag(remove_nag(nags, NAG_qmark), NAG_qmark_qmark);
	} else if (contains_nag(nags, NAG_qmark_xclam)) {
		return ensure_nag(remove_nag(nags, NAG_qmark_xclam), NAG_qmark);
	} else if (contains_nag(nags, NAG_xclam_qmark)) {
		return remove_nag(nags, NAG_xclam_qmark);
	} else if (contains_nag(nags, NAG_xclam)) {
		return ensure_nag(remove_nag(nags, NAG_xclam), NAG_xclam_qmark);
	} else if (contains_nag(nags, NAG_xclam_xclam)) {
		return ensure_nag(remove_nag(nags, NAG_xclam_xclam), NAG_xclam);
	} else {
		return ensure_nag(nags, NAG_qmark_xclam);
	}
}

export function increase_position_evaluation(nags: number[]): number[] {
	if (contains_nag(nags, NAG_white_has_a_decisive_advantage)) {
		// We make the position evaluation cyclic by removing the annotation.
		// This allows us to reach a state where there is no position evaluation.
		return remove_nag(nags, NAG_white_has_a_decisive_advantage);
	} else if (contains_nag(nags, NAG_white_has_a_moderate_advantage)) {
		return ensure_nag(
			remove_nag(nags, NAG_white_has_a_moderate_advantage),
			NAG_white_has_a_decisive_advantage,
		);
	} else if (contains_nag(nags, NAG_white_has_a_slight_advantage)) {
		return ensure_nag(
			remove_nag(nags, NAG_white_has_a_slight_advantage),
			NAG_white_has_a_moderate_advantage,
		);
	} else if (contains_nag(nags, NAG_drawish_position)) {
		return ensure_nag(
			remove_nag(nags, NAG_drawish_position),
			NAG_white_has_a_slight_advantage,
		);
	} else if (contains_nag(nags, NAG_equal_chances_quiet_position)) {
		return ensure_nag(
			remove_nag(nags, NAG_equal_chances_quiet_position),
			NAG_white_has_a_slight_advantage,
		);
	} else if (contains_nag(nags, NAG_equal_chances_active_position)) {
		return ensure_nag(
			remove_nag(nags, NAG_equal_chances_active_position),
			NAG_white_has_a_slight_advantage,
		);
	} else if (contains_nag(nags, NAG_black_has_a_slight_advantage)) {
		return ensure_nag(
			remove_nag(nags, NAG_black_has_a_slight_advantage),
			NAG_drawish_position,
		);
	} else if (contains_nag(nags, NAG_black_has_a_moderate_advantage)) {
		return ensure_nag(
			remove_nag(nags, NAG_black_has_a_moderate_advantage),
			NAG_black_has_a_slight_advantage,
		);
	} else if (contains_nag(nags, NAG_black_has_a_decisive_advantage)) {
		return ensure_nag(
			remove_nag(nags, NAG_black_has_a_decisive_advantage),
			NAG_black_has_a_moderate_advantage,
		);
	} else if (contains_nag(nags, NAG_black_has_a_crushing_advantage)) {
		return ensure_nag(
			remove_nag(nags, NAG_black_has_a_crushing_advantage),
			NAG_black_has_a_decisive_advantage,
		);
	} else if (contains_nag(nags, NAG_unclear_position)) {
		return ensure_nag(
			remove_nag(nags, NAG_unclear_position),
			NAG_drawish_position,
		);
	} else {
		return ensure_nag(nags, NAG_unclear_position);
	}
}

export function decrease_position_evaluation(nags: number[]): number[] {
	if (contains_nag(nags, NAG_black_has_a_decisive_advantage)) {
		// We make the position evaluation cyclic by removing the annotation.
		// This allows us to reach a state where there is no position evaluation.
		return remove_nag(nags, NAG_black_has_a_decisive_advantage);
	} else if (contains_nag(nags, NAG_black_has_a_moderate_advantage)) {
		return ensure_nag(
			remove_nag(nags, NAG_black_has_a_moderate_advantage),
			NAG_black_has_a_decisive_advantage,
		);
	} else if (contains_nag(nags, NAG_black_has_a_slight_advantage)) {
		return ensure_nag(
			remove_nag(nags, NAG_black_has_a_slight_advantage),
			NAG_black_has_a_moderate_advantage,
		);
	} else if (contains_nag(nags, NAG_drawish_position)) {
		return ensure_nag(
			remove_nag(nags, NAG_drawish_position),
			NAG_black_has_a_slight_advantage,
		);
	} else if (contains_nag(nags, NAG_equal_chances_quiet_position)) {
		return ensure_nag(
			remove_nag(nags, NAG_equal_chances_quiet_position),
			NAG_black_has_a_slight_advantage,
		);
	} else if (contains_nag(nags, NAG_equal_chances_active_position)) {
		return ensure_nag(
			remove_nag(nags, NAG_equal_chances_active_position),
			NAG_black_has_a_slight_advantage,
		);
	} else if (contains_nag(nags, NAG_white_has_a_slight_advantage)) {
		return ensure_nag(
			remove_nag(nags, NAG_white_has_a_slight_advantage),
			NAG_drawish_position,
		);
	} else if (contains_nag(nags, NAG_white_has_a_moderate_advantage)) {
		return ensure_nag(
			remove_nag(nags, NAG_white_has_a_moderate_advantage),
			NAG_white_has_a_slight_advantage,
		);
	} else if (contains_nag(nags, NAG_white_has_a_decisive_advantage)) {
		return ensure_nag(
			remove_nag(nags, NAG_white_has_a_decisive_advantage),
			NAG_white_has_a_moderate_advantage,
		);
	} else if (contains_nag(nags, NAG_white_has_a_crushing_advantage)) {
		return ensure_nag(
			remove_nag(nags, NAG_white_has_a_crushing_advantage),
			NAG_white_has_a_decisive_advantage,
		);
	} else if (contains_nag(nags, NAG_unclear_position)) {
		return ensure_nag(
			remove_nag(nags, NAG_unclear_position),
			NAG_drawish_position,
		);
	} else {
		return ensure_nag(nags, NAG_unclear_position);
	}
}

export function annotate_move_correct(nags: number[]): number[] {
	return remove_nags(nags, move_annotation_nags);
}

export function annotate_move_qmark_xclam(nags: number[]): number[] {
	const clean = remove_nags(
		nags,
		remove_nag(move_annotation_nags, NAG_qmark_xclam),
	);
	return ensure_nag(clean, NAG_qmark_xclam);
}

export function annotate_move_qmark(nags: number[]): number[] {
	const clean = remove_nags(nags, remove_nag(move_annotation_nags, NAG_qmark));
	return ensure_nag(clean, NAG_qmark);
}

export function annotate_move_qmark_qmark(nags: number[]): number[] {
	const clean = remove_nags(
		nags,
		remove_nag(move_annotation_nags, NAG_qmark_qmark),
	);
	return ensure_nag(clean, NAG_qmark_qmark);
}

export function annotate_move_xclam_xclam(nags: number[]): number[] {
	const clean = remove_nags(
		nags,
		remove_nag(move_annotation_nags, NAG_xclam_xclam),
	);
	return ensure_nag(clean, NAG_xclam_xclam);
}

export function annotate_move_xclam(nags: number[]): number[] {
	const clean = remove_nags(nags, remove_nag(move_annotation_nags, NAG_xclam));
	return ensure_nag(clean, NAG_xclam);
}

export function annotate_move_xclam_qmark(nags: number[]): number[] {
	const clean = remove_nags(
		nags,
		remove_nag(move_annotation_nags, NAG_xclam_qmark),
	);
	return ensure_nag(clean, NAG_xclam_qmark);
}

function assert_shallow_arrays_equal<T>(actual: T[], expect: T[]) {
	console.assert(
		is_shallow_arrays_equal(actual, expect),
		'actual is',
		JSON.stringify(actual),
		'expect is',
		JSON.stringify(expect),
	);
}
{
	const actual = [NAG_null];
	const expect = [NAG_null];
	assert_shallow_arrays_equal(actual, expect);
}
{
	const nags: number[] = [NAG_null];
	const target: number = NAG_null;
	console.assert(
		contains_nag(nags, target),
		'nags is',
		JSON.stringify(nags),
		'target is',
		JSON.stringify(target),
	);
}
{
	const nags: number[] = [];
	const needle: number = NAG_null;
	console.assert(
		false === contains_nag(nags, needle),
		'nags is',
		JSON.stringify(nags),
		'target is',
		JSON.stringify(needle),
	);
}
{
	const actual = remove_nag([NAG_null, NAG_xclam], NAG_null);
	const expect = [NAG_xclam];
	assert_shallow_arrays_equal(actual, expect);
}
{
	const actual = remove_nag([NAG_null, NAG_xclam], NAG_xclam);
	const expect = [NAG_null];
	assert_shallow_arrays_equal(actual, expect);
}
{
	const actual = remove_nag([NAG_null, NAG_xclam], NAG_qmark_xclam);
	const expect = [NAG_null, NAG_xclam];
	assert_shallow_arrays_equal(actual, expect);
}
{
	const actual = ensure_nag([], NAG_null);
	const expect = [NAG_null];
	assert_shallow_arrays_equal(actual, expect);
}
{
	const actual = ensure_nag([NAG_null], NAG_null);
	const expect = [NAG_null];
	assert_shallow_arrays_equal(actual, expect);
}
{
	const actual = ensure_nag([NAG_null], NAG_xclam);
	const expect = [NAG_null, NAG_xclam];
	assert_shallow_arrays_equal(actual, expect);
}
{
	const actual = ensure_nag([NAG_xclam], NAG_null);
	const expect = [NAG_null, NAG_xclam];
	assert_shallow_arrays_equal(actual, expect);
}
{
	const actual = annotate_move_qmark([]);
	const expect = [NAG_qmark];
	assert_shallow_arrays_equal(actual, expect);
}
