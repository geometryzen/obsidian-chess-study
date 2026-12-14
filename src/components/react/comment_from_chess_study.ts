import { JSONContent } from '@tiptap/react';
import { NeoComments } from '../../lib/neo/NeoComments';
import { NeoMove } from '../../lib/neo/NeoMove';
import { NeoStudy } from '../../lib/neo/NeoStudy';

export function comment_from_chess_study(
	currentMove: NeoMove | null,
	chessStudy: NeoStudy,
	chessStudyComments: NeoComments,
): JSONContent | null {
	if (currentMove) {
		if (chessStudyComments.hasByMoveId(currentMove.moveId)) {
			return chessStudyComments.getByMoveId(currentMove.moveId);
		} else {
			return null;
		}
	} else {
		if (chessStudy.comment) {
			return chessStudy.comment;
		} else {
			return null;
		}
	}
}
