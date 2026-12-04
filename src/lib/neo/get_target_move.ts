import { moves_from_path } from './move_from_path';
import { NeoMove } from './NeoMove';
import { NeoNags } from './NeoNags';
import { NeoStudy } from './NeoStudy';
import { path_from_move } from './path_from_move';

export function get_target_move(
	sourceMove: NeoMove | null,
	sourceStudy: NeoStudy,
	targetStudy: NeoStudy | null,
	defaultMove: NeoMove | null,
): NeoMove | null {
	if (targetStudy && targetStudy.root) {
		const sans = path_from_move(sourceStudy.root, sourceMove);
		const moves = moves_from_path(targetStudy.root, sans);
		if (moves.length == sans.length) {
			return moves[moves.length - 1];
		} else {
			return defaultMove;
		}
	} else {
		return defaultMove;
	}
}

export function get_target_move_else_source(
	sourceMove: NeoMove,
	sourceStudy: NeoStudy,
	targetStudy: NeoStudy | null,
): NeoMove {
	return get_target_move(
		sourceMove,
		sourceStudy,
		targetStudy,
		sourceMove,
	) as NeoMove;
}

export function get_target_nags_else_source_nags(
	sourceMove: NeoMove,
	sourceStudy: NeoStudy,
	sourceNags: NeoNags,
	targetStudy: NeoStudy | null,
	targetNags: NeoNags,
): number[] {
	const targetMove = get_target_move(sourceMove, sourceStudy, targetStudy, null);
	if (targetMove) {
		return targetNags.getByMoveId(targetMove.moveId);
	} else {
		return sourceNags.getByMoveId(sourceMove.moveId);
	}
}
