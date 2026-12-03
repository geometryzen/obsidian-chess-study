import { NeoMove } from '../../lib/neo/NeoMove';
import { NeoStudy } from '../../lib/neo/NeoStudy';
import { ControlProps } from './ControlsProps';

/**
 * Notice that by design, the PgnViewerProps extends ControlProps to pass the properties through.
 */
export interface NeoMovesViewerProps extends ControlProps {
	chessStudy: NeoStudy;
	repertoire: NeoStudy | null;
	/**
	 *
	 */
	currentMove: NeoMove | null;
	/**
	 * The player to move in the initial position.
	 */
	initialPlayer: 'w' | 'b';
	/**
	 * The move number in the initial position.
	 */
	rootMoveNumber: number;
	isVisible: boolean;
	onMoveItemClick: (moveId: string) => void;
}
