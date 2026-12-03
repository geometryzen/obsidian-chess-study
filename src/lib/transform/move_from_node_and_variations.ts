import { JgnMove, JgnVariation } from '../jgn/JgnMove';
import { NeoComments } from '../neo/NeoComments';
import { NeoMove } from '../neo/NeoMove';

export function move_from_node_and_variations(
	node: Pick<
		NeoMove,
		| 'after'
		| 'color'
		| 'from'
		| 'moveId'
		| 'nags'
		| 'promotion'
		| 'san'
		| 'shapes'
		| 'to'
		| 'clock'
		| 'evaluation'
	>,
	variations: JgnVariation[],
	comments: NeoComments,
): JgnMove {
	const move: JgnMove = {
		after: node.after,
		color: node.color,
		comment: comments.getByMoveId(node.moveId),
		from: node.from,
		moveId: node.moveId,
		nags: node.nags,
		promotion: node.promotion,
		san: node.san,
		shapes: node.shapes,
		to: node.to,
		variants: variations,
		clock: node.clock,
		evaluation: node.evaluation,
	};
	return move;
}
