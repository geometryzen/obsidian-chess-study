import { JgnMove, JgnVariation } from '../jgn/JgnMove';
import { JgnStudy } from '../jgn/JgnStudy';
import { NeoComments } from '../neo/NeoComments';
import { NeoMove } from '../neo/NeoMove';
import { NeoShapes } from '../neo/NeoShapes';
import { NeoStudy } from '../neo/NeoStudy';
import { head_and_remaining } from './head_and_remaining';
import { node_from_move_and_links } from './node_from_move_and_links';

export function neo_from_jgn(jgnStudy: JgnStudy): {
	model: NeoStudy;
	comments: NeoComments;
	shapes: NeoShapes;
} {
	const comments = new NeoComments();
	const shapes = new NeoShapes();

	const gameComment = jgnStudy.comment;
	const gameShapes = jgnStudy.shapes;
	const headers = jgnStudy.headers;
	const root: NeoMove | null = node_from_jgn_moves(
		jgnStudy.moves,
		comments,
		shapes,
	);
	const rootFEN = jgnStudy.rootFEN;
	return {
		model: new NeoStudy(gameComment, gameShapes, headers, root, rootFEN),
		comments,
		shapes,
	};
}

function node_from_jgn_moves(
	moves: JgnMove[],
	comments: NeoComments,
	shapes: NeoShapes,
): NeoMove | null {
	if (moves.length > 0) {
		const { x: move, remaining } = head_and_remaining(moves);
		const left = node_from_jgn_moves(remaining, comments, shapes);
		const right: NeoMove | null = node_from_jgn_variations(
			move.variants,
			comments,
			shapes,
		);
		comments.setByMoveId(move.moveId, move.comment, false);
		shapes.setByMoveId(move.moveId, move.shapes, false);
		return node_from_move_and_links(move, left, right);
	} else {
		return null;
	}
}

function node_from_jgn_variations(
	vs: JgnVariation[],
	comments: NeoComments,
	shapes: NeoShapes,
): NeoMove | null {
	if (vs.length > 0) {
		const { x: head_vs, remaining: rem_vs } = head_and_remaining(vs);
		const right = node_from_jgn_variations(rem_vs, comments, shapes);
		const { x: head_move, remaining: rem_moves } = head_and_remaining(
			head_vs.moves,
		);
		const left = node_from_jgn_moves(rem_moves, comments, shapes);
		comments.setByMoveId(head_move.moveId, head_move.comment, false);
		shapes.setByMoveId(head_move.moveId, head_move.shapes, false);
		return node_from_move_and_links(head_move, left, right);
	} else {
		return null;
	}
}
