import { Move } from 'chess.js';
import { DrawShape } from 'chessground/draw';
import { nanoid } from 'nanoid';
import { NeoMove } from '../../lib/neo/NeoMove';

export function move_from_user_move(
	m: Move,
	left: NeoMove | null,
	right: NeoMove | null,
): NeoMove {
	const clock: string | undefined = void 0;
	const evaluation: number | undefined = void 0;
	const nags: number[] = [];
	const shapes: DrawShape[] = [];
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
		shapes,
		m.to,
		left,
		right,
	);
}
