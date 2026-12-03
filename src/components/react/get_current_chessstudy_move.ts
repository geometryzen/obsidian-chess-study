import { get_move_by_id } from '../../lib/neo/get_move_by_id';
import { NeoMove } from '../../lib/neo/NeoMove';
import { NeoStudy } from '../../lib/neo/NeoStudy';

/**
 * dead code
 */
export function get_current_chessstudy_move(
	currentMove: NeoMove | null,
	chessStudy: NeoStudy,
): NeoMove | null {
	if (currentMove) {
		const moveId = currentMove.moveId;

		if (moveId) {
			console.log('get_move_by_id');
			return get_move_by_id(chessStudy, moveId);
		} else {
			return null;
		}
	} else {
		return null;
	}
}
