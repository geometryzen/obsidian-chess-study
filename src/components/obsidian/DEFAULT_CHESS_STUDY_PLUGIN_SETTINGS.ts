import { CHESS_STUDY_KIND_GAME } from '../../lib/config/ChessStudyKind';
import { COMPLETED_POSITION_END } from '../../lib/config/CompletedPosition';
import { INITIAL_POSITION_BEGIN } from '../../lib/config/InitialPosition';
import { ChessStudyPluginSettings } from '../../settings';

/**
 * The values used when there is no corresponding setting.
 */
export const DEFAULT_CHESS_STUDY_PLUGIN_SETTINGS: ChessStudyPluginSettings = {
	boardOrientation: 'white',
	boardColor: 'brown',
	disableCopy: false,
	disableNavigation: false,
	disableSave: false,
	initialPosition: INITIAL_POSITION_BEGIN,
	completedPosition: COMPLETED_POSITION_END,
	readOnly: false,
	showCoordinates: true,
	showEvaluation: false,
	chessStudyKind: CHESS_STUDY_KIND_GAME,
	viewComments: true,
};
