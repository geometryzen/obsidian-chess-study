import { JgnMove, JgnVariation } from '../jgn/JgnMove';
import { NeoComments } from '../neo/NeoComments';
import { NeoMove } from '../neo/NeoMove';
import { NeoNags } from '../neo/NeoNags';
import { NeoShapes } from '../neo/NeoShapes';
import { move_from_node_and_variations } from './move_from_node_and_variations';

export function moves_from_node(
	node: NeoMove | null,
	comments: NeoComments,
	nags: NeoNags,
	shapes: NeoShapes,
): JgnMove[] {
	if (node) {
		const following_moves = moves_from_node(node.left, comments, nags, shapes);
		const variations = variations_from_node(
			node.right,
			node.moveId,
			comments,
			nags,
			shapes,
		);
		const move = move_from_node_and_variations(
			node,
			variations,
			comments,
			nags,
			shapes,
		);
		return [move, ...following_moves];
	} else {
		return [];
	}
}

function variations_from_node(
	node: NeoMove | null,
	parentMoveId: string,
	comments: NeoComments,
	nags: NeoNags,
	shapes: NeoShapes,
): JgnVariation[] {
	if (node) {
		const following_variations = variations_from_node(
			node.right,
			parentMoveId,
			comments,
			nags,
			shapes,
		);
		const following_moves = moves_from_node(node.left, comments, nags, shapes);
		const move = move_from_node_and_variations(node, [], comments, nags, shapes);
		const variation: JgnVariation = {
			parentMoveId,
			moves: [move, ...following_moves],
		};
		return [variation, ...following_variations];
	} else {
		return [];
	}
}
