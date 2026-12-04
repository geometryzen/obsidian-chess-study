import { JgnMove, JgnVariation } from '../jgn/JgnMove';
import { NeoComments } from '../neo/NeoComments';
import { NeoMove } from '../neo/NeoMove';
import { NeoNags } from '../neo/NeoNags';
import { NeoShapes } from '../neo/NeoShapes';

export function move_from_node_and_variations(
	node: Pick<
		NeoMove,
		| 'after'
		| 'color'
		| 'from'
		| 'moveId'
		| 'promotion'
		| 'san'
		| 'to'
		| 'clock'
		| 'evaluation'
	>,
	variations: JgnVariation[],
	comments: NeoComments,
	nags: NeoNags,
	shapes: NeoShapes,
): JgnMove {
	const move: JgnMove = {
		after: node.after,
		color: node.color,
		comment: comments.getByMoveId(node.moveId),
		from: node.from,
		moveId: node.moveId,
		nags: nags.getByMoveId(node.moveId),
		promotion: node.promotion,
		san: node.san,
		shapes: shapes.getByMoveId(node.moveId),
		to: node.to,
		variants: variations,
		clock: node.clock,
		evaluation: node.evaluation,
	};
	return move;
}
