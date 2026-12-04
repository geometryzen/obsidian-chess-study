import { MoveAnnotation } from '../classification';
import {
	NAG_qmark,
	NAG_qmark_qmark,
	NAG_qmark_xclam,
	NAG_xclam,
	NAG_xclam_qmark,
	NAG_xclam_xclam,
} from '../NumericAnnotationGlyphs';
import { NeoMove } from './NeoMove';
import { NeoNags } from './NeoNags';

/**
 * A questionable move is sometimes thought of as an Inaccuracy.
 */
export function is_questionable_move(move: NeoMove, nags: NeoNags): boolean {
	return is_questionable_nags(nags.getByMoveId(move.moveId));
}

export function is_questionable_nags(nags: number[]): boolean {
	return nags.includes(NAG_qmark_xclam);
}
/*
export function is_interesting_move(move: NeoMove): boolean {
	return is_interesting_nags(move.nags);
}
*/

export function is_interesting_nags(nags: number[]): boolean {
	return nags.includes(NAG_xclam_qmark);
}

/**
 * A poor move is sometimes thought of as a Mistake.
 */
export function is_poor_move(move: NeoMove, nags: NeoNags): boolean {
	return is_poor_nags(nags.getByMoveId(move.moveId));
}

export function is_poor_nags(nags: number[]): boolean {
	return nags.includes(NAG_qmark);
}

/**
 * A very poor move is sometimes thought of as a Blunder.
 */
export function is_very_poor_move(move: NeoMove, nags: NeoNags): boolean {
	return is_very_poor_nags(nags.getByMoveId(move.moveId));
}

export function is_very_poor_nags(nags: number[]): boolean {
	return nags.includes(NAG_qmark_qmark);
}

/**
 * An error is either an Inaccuracy or a Mistake of a Blunder.
 */
export function is_error_move(move: NeoMove, nags: NeoNags): boolean {
	return (
		is_questionable_move(move, nags) ||
		is_poor_move(move, nags) ||
		is_very_poor_move(move, nags)
	);
}

/**
 * An correct move is not an error move.
 */
export function is_correct_move(move: NeoMove, nags: NeoNags): boolean {
	return !is_error_move(move, nags);
}
/*
export function is_good_move(move: NeoMove): boolean {
	return is_good_nags(move.nags);
}
*/

export function is_good_nags(nags: number[]): boolean {
	return nags.includes(NAG_xclam);
}
/*
export function is_excellent_move(move: NeoMove): boolean {
	return is_excellent_nags(move.nags);
}
*/

export function is_excellent_nags(nags: number[]): boolean {
	if (Array.isArray(nags)) {
		return nags.includes(NAG_xclam_xclam);
	} else {
		return false;
	}
}
/*
export function move_annotation(move: NeoMove | null): MoveAnnotation | null {
	if (move) {
		return nags_annotation(move.nags);
	} else {
		return null;
	}
}
*/

export function nags_annotation(nags: number[]): MoveAnnotation | null {
	if (is_excellent_nags(nags)) {
		return 'bangbang';
	}
	if (is_good_nags(nags)) {
		return 'bang';
	}
	if (is_interesting_nags(nags)) {
		return 'bangqmark';
	}
	if (is_questionable_nags(nags)) {
		return 'qmarkbang';
	}
	if (is_poor_nags(nags)) {
		return 'qmark';
	}
	if (is_very_poor_nags(nags)) {
		return 'qmarkqmark';
	}
	return null;
}
