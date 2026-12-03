import { JgnMove, JgnVariation } from '../jgn/JgnMove';
import { NeoComments } from '../neo/NeoComments';
import { NeoMove } from '../neo/NeoMove';
import { move_from_node_and_variations } from './move_from_node_and_variations';

export function moves_from_node(
	node: NeoMove | null,
	comments: NeoComments,
): JgnMove[] {
	if (node) {
		const following_moves = moves_from_node(node.left, comments);
		const variations = variations_from_node(node.right, node.moveId, comments);
		const move = move_from_node_and_variations(node, variations, comments);
		return [move, ...following_moves];
	} else {
		return [];
	}
}

function variations_from_node(
	node: NeoMove | null,
	parentMoveId: string,
	comments: NeoComments,
): JgnVariation[] {
	if (node) {
		const following_variations = variations_from_node(
			node.right,
			parentMoveId,
			comments,
		);
		const following_moves = moves_from_node(node.left, comments);
		const move = move_from_node_and_variations(node, [], comments);
		const variation: JgnVariation = {
			parentMoveId,
			moves: [move, ...following_moves],
		};
		return [variation, ...following_variations];
	} else {
		return [];
	}
}
