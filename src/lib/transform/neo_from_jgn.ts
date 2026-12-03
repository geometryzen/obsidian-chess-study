import { JgnStudy } from '../jgn/JgnStudy';
import { JgnMove, JgnVariation } from '../jgn/JgnMove';
import { NeoStudy } from '../neo/NeoStudy';
import { NeoMove } from '../neo/NeoMove';
import { head_and_remaining } from './head_and_remaining';
import { node_from_move_and_links } from './node_from_move_and_links';
import { NeoComments } from '../neo/NeoComments';
// import { NeoComments } from '../neo/NeoComments';

export function neo_from_jgn(jgnStudy: JgnStudy): {
	model: NeoStudy;
	comments: NeoComments;
} {
	const comment = jgnStudy.comment;
	const comments = new NeoComments();
	const shapes = jgnStudy.shapes;
	const headers = jgnStudy.headers;
	const root: NeoMove | null = node_from_jgn_moves(jgnStudy.moves, comments);
	const rootFEN = jgnStudy.rootFEN;
	return {
		model: new NeoStudy(comment, shapes, headers, root, rootFEN),
		comments,
	};
}

function node_from_jgn_moves(
	moves: JgnMove[],
	comments: NeoComments,
): NeoMove | null {
	if (moves.length > 0) {
		const { x: move, remaining } = head_and_remaining(moves);
		const left = node_from_jgn_moves(remaining, comments);
		const right: NeoMove | null = node_from_jgn_variations(
			move.variants,
			comments,
		);
		comments.setByMoveId(move.moveId, move.comment, false);
		return node_from_move_and_links(move, left, right);
	} else {
		return null;
	}
}

function node_from_jgn_variations(
	vs: JgnVariation[],
	comments: NeoComments,
): NeoMove | null {
	if (vs.length > 0) {
		const { x: head_vs, remaining: rem_vs } = head_and_remaining(vs);
		const right = node_from_jgn_variations(rem_vs, comments);
		const { x: head_move, remaining: rem_moves } = head_and_remaining(
			head_vs.moves,
		);
		const left = node_from_jgn_moves(rem_moves, comments);
		comments.setByMoveId(head_move.moveId, head_move.comment, false);
		return node_from_move_and_links(head_move, left, right);
	} else {
		return null;
	}
}
