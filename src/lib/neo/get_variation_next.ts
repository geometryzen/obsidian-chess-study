import { NeoMove } from './NeoMove';

/**
 * A "code as comment function that returns move.right".
 */
export function get_variation_next(move: NeoMove): NeoMove | null {
	return move.right;
}
