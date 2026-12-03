import { ChessStudyKind } from '../../lib/config/ChessStudyKind.js';
import { NeoMove } from '../../lib/neo/NeoMove.js';

export interface ControlProps {
	disableCopy: boolean;
	disableNavigation: boolean;
	disableSave: boolean;
	readOnly: boolean;
	chessStudyKind: ChessStudyKind;
	currentMove: NeoMove | null;
	onBeginButtonClick: () => void;
	onBackButtonClick: () => void;
	onForwardButtonClick: () => void;
	onEndButtonClick: () => void;
	onCopyFenButtonClick: () => void;
	onCopyPgnButtonClick: () => void;
	onSaveButtonClick: () => void;
	onDeleteButtonClick: (moveId: string) => void;
	onIncreaseMoveAnnotation: () => void;
	onDecreaseMoveAnnotation: () => void;
	onIncreasePositionEvaluation: () => void;
	onDecreasePositionEvaluation: () => void;
	onResetButtonClick: () => void;
	onFlipButtonClick: () => void;
	onSettingsButtonClick: () => void;
	onSearchDatabase: () => void;
	onPromoteLine: () => void;
	onDemoteLine: () => void;
}
