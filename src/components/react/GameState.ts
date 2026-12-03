import { NeoComments } from '../../lib/neo/NeoComments';
import { NeoMove } from '../../lib/neo/NeoMove';
import { NeoStudy } from '../../lib/neo/NeoStudy';

export interface GameState {
	/**
	 * The current move in the chessStudy property.
	 * Note that this may only be used with the chessStudy property (it cannot be used with the repertoire property).
	 */
	currentMove: NeoMove | null;
	/**
	 *
	 */
	chessStudy: NeoStudy;
	chessStudyComments: NeoComments;
	/**
	 *
	 */
	repertoire: NeoStudy | null;
	repertoireComments: NeoComments;
	/**
	 * Determines whether the comments are visible or not.
	 */
	isCommentsHidden: boolean;
	/**
	 * Determines whether the move navigation buttons are visible.
	 */
	isNavigationHidden: boolean;
	/**
	 * Determines whether the notation is visible or not.
	 */
	isNotationHidden: boolean;
	/**
	 * Determines whether the Board View has mouse or pointer interaction.
	 */
	isViewOnly: boolean;
}
