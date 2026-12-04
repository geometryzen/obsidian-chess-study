import { Move } from 'chess.js';
import { nanoid } from 'nanoid';
import { NeoMove } from '../../lib/neo/NeoMove';

export function move_from_user_move(
	m: Move,
	left: NeoMove | null,
	right: NeoMove | null,
): NeoMove {
	// TODO: Perhaps all of these should be external?
	const clock: string | undefined = void 0;
	const evaluation: number | undefined = void 0;
	const nags: number[] = [];
	return new NeoMove(
		m.after,
		clock,
		m.color,
		evaluation,
		m.from,
		nanoid(),
		nags,
		m.promotion,
		m.san,
		m.to,
		left,
		right,
	);
}
