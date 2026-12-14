import { JSONContent } from '@tiptap/react';
import { get_target_move } from '../../lib/neo/get_target_move';
import { NeoComments } from '../../lib/neo/NeoComments';
import { NeoMove } from '../../lib/neo/NeoMove';
import { NeoStudy } from '../../lib/neo/NeoStudy';
import { comment_from_chess_study } from './comment_from_chess_study';

/**
 * If there us a current move then we return the comment for that move,
 * Otherwise we return the comment for the study itself.
 */
export function comment_from_game_state(
	currentMove: NeoMove | null,
	chessStudy: NeoStudy,
	chessStudyComments: NeoComments,
	repertoire: NeoStudy | null,
	repertoireComments: NeoComments,
): JSONContent | null {
	if (repertoire) {
		if (currentMove) {
			// console.lg(`currentChessStudyMove is defined: ${state.currentChessStudyMove.san}`);
		} else {
			// console.lg('currentChessStudyMove is NOT defined');
		}
		const currentRepertoireMove = get_target_move(
			currentMove,
			chessStudy,
			repertoire,
			null,
		);
		if (currentRepertoireMove) {
			if (repertoireComments.hasByMoveId(currentRepertoireMove.moveId)) {
				return repertoireComments.getByMoveId(currentRepertoireMove.moveId);
			} else {
				if (currentMove) {
					if (chessStudyComments.hasByMoveId(currentMove.moveId)) {
						return chessStudyComments.getByMoveId(currentMove.moveId);
					} else {
						return null;
					}
				} else {
					return null;
				}
			}
		} else {
			// console.lg('currentRepertoireMove is NOT defined');
			// We are out of repertoire.
			return comment_from_chess_study(currentMove, chessStudy, chessStudyComments);
		}
	} else {
		// console.lg('There is no repertoire defined.');
		// There is no repertoire file so the only thing that makes sense is to use the chessStudy.
		return comment_from_chess_study(currentMove, chessStudy, chessStudyComments);
	}
}
