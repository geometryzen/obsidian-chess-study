import { JgnMove } from '../jgn/JgnMove';
import { NeoMove } from '../neo/NeoMove';

/**
 *
 * @param move
 * @param left
 * @param right
 * @param comments Receives the comment associated with the move.
 * @returns
 */
export function node_from_move_and_links(
	move: Pick<
		JgnMove,
		| 'after'
		| 'clock'
		| 'color'
		| 'evaluation'
		| 'from'
		| 'moveId'
		| 'nags'
		| 'promotion'
		| 'san'
		| 'shapes'
		| 'to'
	>,
	left: NeoMove | null,
	right: NeoMove | null,
): NeoMove {
	return new NeoMove(
		move.after,
		move.clock,
		move.color,
		move.evaluation,
		move.from,
		move.moveId,
		move.nags,
		move.promotion,
		move.san,
		move.shapes,
		move.to,
		left,
		right,
	);
}
