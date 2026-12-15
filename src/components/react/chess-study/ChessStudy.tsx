import { generateText, JSONContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Chess as ChessPosition, Move } from 'chess.js';
import { Api as ChessView } from 'chessground/api';
import { DrawShape } from 'chessground/draw';
import { Key } from 'chessground/types';
import * as React from 'react';
import { useCallback, useMemo, useState } from 'react';
import { useImmerReducer } from 'use-immer';
import { initialize_position } from '../../../lib/chess-logic/initialize_position';
import {
	badgeSvg,
	MoveAnnotation,
	moveAnnotationMap,
} from '../../../lib/classification';
import { InitialPosition } from '../../../lib/config/InitialPosition';
import { jgn_to_pgn_string } from '../../../lib/jgn/jgn_to_pgn_string';
import { clone_study } from '../../../lib/neo/clone_study.js';
import { find_parent } from '../../../lib/neo/find_parent';
import { get_move_by_id } from '../../../lib/neo/get_move_by_id';
import { get_next_move } from '../../../lib/neo/get_next_move';
import {
	get_target_move,
	get_target_move_else_source,
} from '../../../lib/neo/get_target_move';
import { get_variation_next } from '../../../lib/neo/get_variation_next.js';
import { get_variation_prev } from '../../../lib/neo/get_variation_prev.js';
import { has_move_by_id } from '../../../lib/neo/has_move_by_id.js';
import { initial_move_from_neo_study } from '../../../lib/neo/initial_move_from_neo_study.js';
import { nags_annotation } from '../../../lib/neo/nags-helpers';
import { NeoComments } from '../../../lib/neo/NeoComments';
import { NeoNags } from '../../../lib/neo/NeoNags';
import { NeoShapes } from '../../../lib/neo/NeoShapes';
import { NeoStudy } from '../../../lib/neo/NeoStudy.js';
import {
	annotate_move_qmark,
	annotate_move_qmark_qmark,
	annotate_move_qmark_xclam,
	annotate_move_xclam,
	annotate_move_xclam_qmark,
	annotate_move_xclam_xclam,
	decrease_move_evaluation,
	decrease_position_evaluation,
	increase_move_evaluation,
	increase_position_evaluation,
	remove_move_annotations,
} from '../../../lib/NumericAnnotationGlyphs';
import { initialOrientation } from '../../../lib/orientation';
import { jgn_from_neo } from '../../../lib/transform/jgn_from_neo';
import { update_board_view_from_position } from '../../../lib/ui-state/update_board_view_from_position';
import { ChessStudyPluginSettings } from '../../../settings';
import {
	ChessgroundWrapper,
	ChessgroundWrapperProps,
} from '../chessground-wrapper';
import { ChessStudyEventHandler } from '../ChessStudyEventHandler';
import { comment_from_game_state } from '../comment_from_game_state';
import { CommentSection } from '../CommentSection';
import { createChessStudyEventHandler } from '../createChessStudyEventHandler';
import { EvalBar } from '../evaluation-bar';
import { GameState } from '../GameState';
import { has_no_moves } from '../has_no_moves';
import { NeoMovesViewer } from '../NeoMovesViewer';
import { ChessStudyAppConfig, ChessStudyHost } from './ChessStudyHost';
import { ChessStudyLoader } from './ChessStudyLoader';

export type ChessStudyConfig = ChessgroundWrapperProps;

interface ChessStudyProps {
	/**
	 * The markdown source (unparsed).
	 */
	source: string;
	/**
	 * We would like to not have thsi so that we can decouple from Obsidian.
	 */
	host: ChessStudyHost;
	pluginSettings: ChessStudyPluginSettings;
	// Why does this appear to duplicate the property in the pluginSettings?
	initialPos: InitialPosition;
	config: ChessStudyAppConfig;
	chessStudy: NeoStudy;
	chessStudyComments: NeoComments;
	chessStudyNags: NeoNags;
	chessStudyShapes: NeoShapes;
	repertoire: NeoStudy | null;
	repertoireComments: NeoComments;
	repertoireNags: NeoNags;
	repertoireShapes: NeoShapes;
	studyLoader: ChessStudyLoader;
}
/*
export interface MoveToken {
	readonly moveId: string;
	readonly comment: JSONContent | null;
	readonly shapes: DrawShape[];
}
*/

/** Named rather than inlined below, where prettier's indentation of a wide
 *  union member trips no-mixed-spaces-and-tabs. */
interface MoveAnnotationEvent {
	type: 'SET_MOVE_ANNOTATION';
	classification: MoveAnnotation | null;
	/** Defaults to the current move; the context menu passes an explicit one. */
	moveId?: string;
}

export type GameEvent =
	| { type: 'PLAY_MOVE'; move: Move }
	| { type: 'DELETE_MOVE'; moveId: string }
	| { type: 'GOTO_BEGIN_POSITION' }
	| { type: 'GOTO_NEXT_MOVE' }
	| { type: 'GOTO_PREV_MOVE' }
	| { type: 'GOTO_END_POSITION' }
	| { type: 'GOTO_MOVE'; moveId: string }
	| { type: 'SYNC_COMMENT'; comment: JSONContent | null }
	| MoveAnnotationEvent
	| { type: 'EVALUATE_MOVE'; direction: 1 | -1 }
	| { type: 'EVALUATE_POSITION'; direction: 1 | -1 }
	| { type: 'PROMOTE_LINE' }
	| { type: 'DEMOTE_LINE' }
	| { type: 'RESET' }
	| { type: 'SYNC_SHAPES'; shapes: DrawShape[] };

/**
 * This is the top-level React component in our Markdown renderer.
 */
export const ChessStudy = ({
	source,
	host,
	pluginSettings,
	initialPos: initialPosition,
	config,
	chessStudy,
	chessStudyComments,
	chessStudyNags,
	chessStudyShapes,
	repertoire,
	repertoireComments,
	repertoireNags,
	repertoireShapes,
	studyLoader,
}: ChessStudyProps) => {
	// Parse Obsidian / Code Block Settings
	const {
		boardColor,
		boardOrientation,
		disableCopy,
		disableNavigation,
		disableSave,
		// initialPosition: ignoreMe,
		readOnly,
		showCoordinates,
		showEvaluation,
		chessStudyKind,
		viewComments,
		chessStudyId,
		repertoireId,
	} = host.parse_user_config(pluginSettings, source);

	// Setup Chessground API
	const [chessView, setChessView] = useState<ChessView | null>(null);

	const [orientation, setOrientation] = useState(() =>
		initialOrientation({
			blockOrientation: host.parseBlockConfig(source).boardOrientation,
			// playerColor: chessRepertoireData.playerColor,
			defaultOrientation: boardOrientation,
		}),
	);

	const chessgroundConfig = useMemo(
		// TODO: Setting the lastMove to the empty array can make the highlightomh not work!
		() => ({
			orientation,
			coordinates: showCoordinates /*, lastMove: [] as Key[]*/,
		}),
		[orientation, showCoordinates],
	);

	// Setup Chess.js API
	const [initialChessLogic, initialPlayer, rootMoveNumber] = useMemo(() => {
		const { pos, rootMoveNumber } = initialize_position(
			chessStudy,
			config.initialPosition,
		);

		// TODO: We may have to review this given that we can advance the position using the initialPosition parameter.
		// This may actually be the current player?
		const initialPlayer: 'w' | 'b' = pos.turn();

		return [pos, initialPlayer, rootMoveNumber];
	}, [chessStudy, config.initialPosition]);

	/**
	 * These names are quite good since we would like to use chess.js
	 * in its role as a position analyzer and not for game management (which it does no do so well)
	 */
	const [chessLogic, setChessLogic] = useState(initialChessLogic);

	const handler: ChessStudyEventHandler = createChessStudyEventHandler(
		chessStudyKind,
		chessView,
		chessLogic,
		setChessLogic,
	);

	function initial_move() {
		return initial_move_from_neo_study(chessStudy, initialPosition);
	}

	// Because of strict rendering, the initialState is created when the chessView
	const initialState: GameState = {
		/**
		 *
		 */
		currentMove: initial_move(),
		/**
		 * Placing this here to illustrate how the game state can migrate toward the tree model.
		 */
		chessStudy,
		chessStudyComments,
		chessStudyNags,
		chessStudyShapes,
		/**
		 *
		 */
		repertoire,
		repertoireComments,
		repertoireNags,
		repertoireShapes,
		/**
		 * In most cases the comments are visible.
		 * However, in the case of puzzle-like modes, the comments are the hints, and may be hidden.
		 */
		isCommentsHidden: !viewComments,
		/**
		 * In most cases the navigation buttons are visible.
		 * However, in the case of puzzle-like modes, the navigation buttons would provide access to the main line, and may be hidden.
		 */
		isNavigationHidden: disableNavigation,
		/**
		 * In most use cases the notation is visible.
		 * However, in the case of a puzzle-like modes, the notation is the solution, and may be hidden.
		 */
		isNotationHidden: false,
		/**
		 * This property is synchronized with the Board View (currently Chessground).
		 */
		isViewOnly: false,
	};

	handler.setInitialState(
		initialState,
		initialState.currentMove,
		initialState.chessStudy,
	);

	// Why are we using use-immer instead of React's useReducer hook?
	// The purpose is to have immutable state and the immer librray helps with the handling.
	// This may be more efficient than using mutable state?
	const [gameState, dispatch] = useImmerReducer<GameState, GameEvent>(
		// The first argument is the reducer function
		(state: GameState, event: GameEvent) => {
			switch (event.type) {
				case 'GOTO_NEXT_MOVE': {
					if (state.currentMove) {
						if (get_next_move(state.currentMove)) {
							state.currentMove = handler.gotoNextMove(state);
						}
					} else {
						state.currentMove = handler.gotoNextMove(state);
					}
					break;
				}
				case 'GOTO_PREV_MOVE': {
					state.currentMove = handler.gotoPrevMove(state);
					break;
				}
				case 'DELETE_MOVE': {
					if (!chessView || has_no_moves(state)) return state;
					if (state.currentMove) {
						// const moveId = state.currentMove.moveId;
						// For some reason we get two events so we must be idempotent.
						if (has_move_by_id(state.chessStudy, event.moveId)) {
							state.chessStudy = clone_study(state.chessStudy);
							const target = get_move_by_id(state.chessStudy, event.moveId);
							const parent = find_parent(state.chessStudy.root, target);
							if (parent) {
								if (parent.left === target) {
									parent.left = target.right;
								} else {
									parent.right = target.right;
								}
								state.currentMove = parent;
								const pos = new ChessPosition(parent.after);
								update_board_view_from_position(chessView, pos);
								setChessLogic(pos);
							} else {
								// We must be deleting the root node
								state.chessStudy = state.chessStudy.setRoot(null);
								state.currentMove = null;
								const pos = new ChessPosition(state.chessStudy.rootFEN);
								update_board_view_from_position(chessView, pos);
								setChessLogic(pos);
							}
						} else {
							// console.lg('Ignoring the event because the node no longer exists');
						}
					} else {
						// console.lg('There is no current move');
					}
					break;
				}
				case 'GOTO_MOVE': {
					// When a move is clicked in the user interface, the identifier is from the chessStudy.
					const chessStudyMove = handler.gotoMove(state, event.moveId);
					state.currentMove = chessStudyMove;
					break;
				}
				case 'RESET': {
					handler.reset(state, initialPosition);
					break;
				}
				case 'SYNC_SHAPES': {
					if (state.currentMove) {
						const currentRepertoireMove = get_target_move(
							state.currentMove,
							state.chessStudy,
							state.repertoire,
							null,
						);
						if (currentRepertoireMove) {
							state.repertoireShapes = state.repertoireShapes.setByMoveId(
								currentRepertoireMove.moveId,
								event.shapes,
								true,
							);
							state.chessStudyShapes = state.chessStudyShapes.setByMoveId(
								state.currentMove.moveId,
								event.shapes,
								true,
							);
						} else {
							state.chessStudyShapes = state.chessStudyShapes.setByMoveId(
								state.currentMove.moveId,
								event.shapes,
								true,
							);
						}
					} else {
						state.chessStudy = state.chessStudy.setShapes(event.shapes);
					}
					return state;
				}
				case 'SYNC_COMMENT': {
					if (state.currentMove) {
						const currentRepertoireMove = get_target_move(
							state.currentMove,
							state.chessStudy,
							state.repertoire,
							null,
						);
						if (event.comment) {
							const strval = generateText(event.comment, [StarterKit]);
							if (strval.trim().length > 0) {
								// The comment is genuine is visible to the user.
								if (currentRepertoireMove) {
									state.repertoireComments = state.repertoireComments.setByMoveId(
										currentRepertoireMove.moveId,
										event.comment,
										true,
									);
									state.chessStudyComments = state.chessStudyComments.setByMoveId(
										state.currentMove.moveId,
										event.comment,
										true,
									);
								} else {
									state.chessStudyComments = state.chessStudyComments.setByMoveId(
										state.currentMove.moveId,
										event.comment,
										true,
									);
								}
							} else {
								// The comment is a blank string.
								// TODO: Experiment with undefined in order to remove the property and make the file compact.
								if (currentRepertoireMove) {
									state.repertoireComments = state.repertoireComments.setByMoveId(
										currentRepertoireMove.moveId,
										null,
										true,
									);
									state.chessStudyComments = state.chessStudyComments.setByMoveId(
										state.currentMove.moveId,
										null,
										true,
									);
								} else {
									state.chessStudyComments = state.chessStudyComments.setByMoveId(
										state.currentMove.moveId,
										null,
										true,
									);
								}
							}
						} else {
							// the comment is null or perhaps undefined
							state.chessStudyComments = state.chessStudyComments.setByMoveId(
								state.currentMove.moveId,
								null,
								true,
							);
						}
					} else {
						// When there is no current move then we apply the comment to the game itself.
						if (event.comment) {
							// TODO: DRY
							const strval = generateText(event.comment, [StarterKit]);
							if (strval.trim().length > 0) {
								// The comment is genuine is visible to the user.
								state.chessStudy = state.chessStudy.setComment(event.comment);
							} else {
								// The comment is a blank string.
								state.chessStudy = state.chessStudy.setComment(null);
							}
						} else {
							// the comment is null or perhaps undefined
							state.chessStudy = state.chessStudy.setComment(null);
						}
					}
					return state;
				}
				case 'SET_MOVE_ANNOTATION': {
					if (has_no_moves(state)) return state;
					if (state.currentMove) {
						const move = get_target_move(
							state.currentMove,
							chessStudy,
							repertoire,
							null,
						);
						switch (event.classification) {
							case 'bangbang': {
								const moveId = state.currentMove.moveId;
								const old_nags = state.chessStudyNags.getByMoveId(moveId);
								const new_nags = annotate_move_xclam_xclam(old_nags);
								state.chessStudyNags = state.chessStudyNags.setByMoveId(
									moveId,
									new_nags,
									true,
								);
								if (move) {
									state.repertoireNags.setByMoveId(move.moveId, new_nags, false);
								}
								break;
							}
							case 'bang': {
								const moveId = state.currentMove.moveId;
								const old_nags = state.chessStudyNags.getByMoveId(moveId);
								const new_nags = annotate_move_xclam(old_nags);
								state.chessStudyNags = state.chessStudyNags.setByMoveId(
									moveId,
									new_nags,
									true,
								);
								if (move) {
									state.repertoireNags.setByMoveId(move.moveId, new_nags, false);
								}
								break;
							}
							case 'bangqmark': {
								const moveId = state.currentMove.moveId;
								const old_nags = state.chessStudyNags.getByMoveId(moveId);
								const new_nags = annotate_move_xclam_qmark(old_nags);
								state.chessStudyNags = state.chessStudyNags.setByMoveId(
									moveId,
									new_nags,
									true,
								);
								if (move) {
									state.repertoireNags.setByMoveId(move.moveId, new_nags, false);
								}
								break;
							}
							case 'qmarkbang': {
								const moveId = state.currentMove.moveId;
								const old_nags = state.chessStudyNags.getByMoveId(moveId);
								const new_nags = annotate_move_qmark_xclam(old_nags);
								state.chessStudyNags = state.chessStudyNags.setByMoveId(
									moveId,
									new_nags,
									true,
								);
								if (move) {
									state.repertoireNags.setByMoveId(move.moveId, new_nags, false);
								}
								break;
							}
							case 'qmark': {
								const moveId = state.currentMove.moveId;
								const old_nags = state.chessStudyNags.getByMoveId(moveId);
								const new_nags = annotate_move_qmark(old_nags);
								state.chessStudyNags = state.chessStudyNags.setByMoveId(
									moveId,
									new_nags,
									true,
								);
								if (move) {
									state.repertoireNags.setByMoveId(move.moveId, new_nags, false);
								}
								break;
							}
							case 'qmarkqmark': {
								const moveId = state.currentMove.moveId;
								const old_nags = state.chessStudyNags.getByMoveId(moveId);
								const new_nags = annotate_move_qmark_qmark(old_nags);
								state.chessStudyNags = state.chessStudyNags.setByMoveId(
									moveId,
									new_nags,
									true,
								);
								if (move) {
									state.repertoireNags.setByMoveId(move.moveId, new_nags, false);
								}
								break;
							}
							default: {
								const moveId = state.currentMove.moveId;
								const old_nags = state.chessStudyNags.getByMoveId(moveId);
								const new_nags = remove_move_annotations(old_nags);
								state.chessStudyNags = state.chessStudyNags.setByMoveId(
									moveId,
									new_nags,
									true,
								);
								if (move) {
									state.repertoireNags.setByMoveId(move.moveId, new_nags, false);
								}
								break;
							}
						}
					} else {
						// Do nothing
					}
					return state;
				}
				case 'PLAY_MOVE': {
					// If we play a move from the root, how does the comment UI know that we have made a move?
					handler.playMove(
						state,
						event.move,
						config.boardOrientation === 'white' ? 'w' : 'b',
						config.completedPosition,
					);
					return state;
				}
				case 'EVALUATE_MOVE': {
					if (state.currentMove) {
						const move = get_target_move_else_source(
							state.currentMove,
							state.chessStudy,
							state.repertoire,
						);
						switch (event.direction) {
							case 1: {
								const moveId = state.currentMove.moveId;
								const old_nags = state.chessStudyNags.getByMoveId(moveId);
								const new_nags = increase_move_evaluation(old_nags);
								state.chessStudyNags = state.chessStudyNags.setByMoveId(
									moveId,
									new_nags,
									true,
								);
								if (move) {
									state.repertoireNags.setByMoveId(move.moveId, new_nags, false);
								}
								break;
							}
							case -1: {
								const moveId = state.currentMove.moveId;
								const old_nags = state.chessStudyNags.getByMoveId(moveId);
								const new_nags = decrease_move_evaluation(old_nags);
								state.chessStudyNags = state.chessStudyNags.setByMoveId(
									moveId,
									new_nags,
									true,
								);
								if (move) {
									state.repertoireNags.setByMoveId(move.moveId, new_nags, false);
								}
								break;
							}
						}
					}
					return state;
				}
				case 'EVALUATE_POSITION': {
					if (state.currentMove) {
						const move = get_target_move_else_source(
							state.currentMove,
							state.chessStudy,
							state.repertoire,
						);
						switch (event.direction) {
							case 1: {
								const moveId = state.currentMove.moveId;
								const old_nags = state.chessStudyNags.getByMoveId(moveId);
								const new_nags = increase_position_evaluation(old_nags);
								state.chessStudyNags = state.chessStudyNags.setByMoveId(
									moveId,
									new_nags,
									true,
								);
								if (move) {
									state.repertoireNags.setByMoveId(move.moveId, new_nags, false);
								}
								break;
							}
							case -1: {
								const moveId = state.currentMove.moveId;
								const old_nags = state.chessStudyNags.getByMoveId(moveId);
								const new_nags = decrease_position_evaluation(old_nags);
								state.chessStudyNags = state.chessStudyNags.setByMoveId(
									moveId,
									new_nags,
									true,
								);
								if (move) {
									state.repertoireNags.setByMoveId(move.moveId, new_nags, false);
								}
								break;
							}
						}
					}
					return state;
				}
				case 'PROMOTE_LINE': {
					if (state.currentMove) {
						const other = get_variation_prev(
							state.chessStudy.root,
							state.currentMove,
						);
						if (other) {
							const uber = find_parent(state.chessStudy.root, other);
							if (uber) {
								other.right = state.currentMove.right;
								if (uber.right === other) {
									uber.right = state.currentMove;
								} else {
									uber.left = state.currentMove;
								}
								state.currentMove.right = other;
							} else {
								// The other was the root, now the root will be the move.
								other.right = state.currentMove.right;
								state.currentMove.right = other;
								state.chessStudy = state.chessStudy.setRoot(state.currentMove);
							}
							const chessStudy = clone_study(state.chessStudy);
							state.currentMove = get_move_by_id(chessStudy, state.currentMove.moveId);
							state.chessStudy = chessStudy;
						} else {
							// console.lg("You can't promote a line if it does not have a superior variation.");
						}
					}
					return state;
				}
				case 'DEMOTE_LINE': {
					if (state.currentMove) {
						const other = get_variation_next(state.currentMove);
						if (other) {
							const uber = find_parent(state.chessStudy.root, state.currentMove);
							if (uber) {
								state.currentMove.right = other.right;
								if (uber.right === state.currentMove) {
									uber.right = other;
								} else {
									uber.left = other;
								}
								other.right = state.currentMove;
							} else {
								// The move was the root, now the root will be the other.
								state.currentMove.right = other.right;
								other.right = state.currentMove;
								state.chessStudy = state.chessStudy.setRoot(other);
							}
							const chessStudy = clone_study(state.chessStudy);
							if (state.currentMove) {
								state.currentMove = get_move_by_id(
									chessStudy,
									state.currentMove.moveId,
								);
							}
							state.chessStudy = chessStudy;
						} else {
							// console.lg("You can't demote a line if it does not have an inferior variation.");
						}
					}
					return state;
				}
				default: {
					break;
				}
			}
		},
		// The second argument is the initial state.
		initialState,
	);

	// I don't think this can be called since the DOM has not rendered.
	// dispatch({ type: 'GOTO_NEXT_MOVE' });

	const onSaveButtonClick = useCallback(async () => {
		try {
			await studyLoader.saveNeoStudy(
				gameState.chessStudy,
				gameState.chessStudyComments,
				gameState.chessStudyNags,
				gameState.chessStudyShapes,
				chessStudyId,
			);
			if (gameState.repertoire) {
				await studyLoader.saveNeoStudy(
					gameState.repertoire,
					gameState.repertoireComments,
					gameState.repertoireNags,
					gameState.repertoireShapes,
					repertoireId,
				);
			}
			host.notice('Save successfull!');
		} catch (e) {
			host.notice(`Something went wrong during saving: Cause: ${e}`, 0);
		}
	}, [
		chessStudyId,
		host,
		repertoireId,
		studyLoader,
		gameState.chessStudy,
		gameState.chessStudyComments,
		gameState.chessStudyNags,
		gameState.chessStudyShapes,
		gameState.repertoire,
		gameState.repertoireComments,
		gameState.repertoireNags,
		gameState.repertoireShapes,
	]);

	const autoShapes: DrawShape[] = useMemo(() => {
		const move = gameState.currentMove;

		if (!move) return [];

		const key = nags_annotation(
			gameState.chessStudyNags.getByMoveId(move.moveId),
		);
		if (!key) return [];
		const mark = moveAnnotationMap[key];
		/*
		const mark = drawnMoveIds.has(move.moveId)
			? DRAW_MARK
			: classification
			? CLASSIFICATIONS[classification]
			: null;
		*/
		if (!mark) return [];

		return [
			{
				orig: move.to as Key,
				customSvg: badgeSvg(mark.glyph, mark.color),
			},
		];
	}, [/*drawnMoveIds, */ gameState.currentMove, gameState.chessStudyNags]);

	const moveLabel = useMemo(
		() => {
			const move = gameState.currentMove;
			if (move) {
				return move?.san;
			} else {
				return null;
			}
		},
		/*
			getMoveLabel(
				gameState.repertoire,
				currentMoveId,
				firstPlayer,
				initialMoveNumber
			)},
			*/
		[gameState.currentMove],
	);

	const currentComment = useMemo(() => {
		console.log(
			'The gameState has changed so we are updating the currentComment.',
		);
		return comment_from_game_state(
			gameState.currentMove,
			gameState.chessStudy,
			gameState.chessStudyComments,
			gameState.repertoire,
			gameState.repertoireComments,
		);
	}, [
		gameState.currentMove,
		gameState.chessStudy,
		gameState.chessStudyComments,
		gameState.repertoire,
		gameState.repertoireComments,
	]);

	return (
		<div className="chess-study">
			<div className="cs-main">
				<div className="cs-board-row">
					{showEvaluation && (
						<EvalBar fen={chessLogic.fen()} orientation={orientation} />
					)}

					<div className="cs-board-wrap">
						<ChessgroundWrapper
							api={chessView}
							setApi={setChessView}
							config={chessgroundConfig}
							boardColor={boardColor}
							chess={chessLogic}
							onMove={(move: Move) => dispatch({ type: 'PLAY_MOVE', move })}
							isViewOnly={gameState.isViewOnly}
							canDraw={/*drawing.enabled*/ true}
							savesShapes={/*drawing.saved*/ true}
							syncShapes={(shapes: DrawShape[]) =>
								dispatch({ type: 'SYNC_SHAPES', shapes })
							}
							shapes={handler.shapes(gameState)}
							autoShapes={autoShapes}
						/>
					</div>
				</div>
				{
					<div className="cs-pgn-container">
						<NeoMovesViewer
							chessStudy={gameState.chessStudy}
							chessStudyNags={gameState.chessStudyNags}
							repertoire={gameState.repertoire}
							repertoireNags={gameState.repertoireNags}
							currentMove={gameState.currentMove}
							initialPlayer={initialPlayer}
							rootMoveNumber={rootMoveNumber}
							isVisible={!gameState.isNotationHidden}
							onMoveItemClick={(moveId: string) =>
								dispatch({
									type: 'GOTO_MOVE',
									moveId: moveId,
								})
							}
							disableCopy={disableCopy}
							disableNavigation={gameState.isNavigationHidden}
							disableSave={disableSave}
							readOnly={readOnly}
							chessStudyKind={chessStudyKind}
							onBeginButtonClick={() => dispatch({ type: 'GOTO_BEGIN_POSITION' })}
							onBackButtonClick={() => dispatch({ type: 'GOTO_PREV_MOVE' })}
							onForwardButtonClick={() => dispatch({ type: 'GOTO_NEXT_MOVE' })}
							onEndButtonClick={() => dispatch({ type: 'GOTO_END_POSITION' })}
							onCopyFenButtonClick={() => {
								navigator.clipboard
									.writeText(chessLogic.fen())
									.then(() => {
										host.notice('Copied FEN to clipboard!');
									})
									.catch((e) => {
										host.notice(`Could not copy FEN to clipboard. Cause: ${e}`);
									});
							}}
							onCopyPgnButtonClick={() => {
								try {
									// We currently only have a serializer from JGN to PGN.
									// So we must convert our NEO structure to JGN and then serialize to PGN.
									// TODO: neo_to_pgn_string function.
									const jgn = jgn_from_neo(
										gameState.chessStudy,
										gameState.chessStudyComments,
										gameState.chessStudyNags,
										gameState.chessStudyShapes,
									);
									const pgn_string = jgn_to_pgn_string(jgn);
									navigator.clipboard
										.writeText(pgn_string)
										.then(() => {
											host.notice('Copied PGN to clipboard!');
										})
										.catch((e) => {
											host.notice(`Could not copy PGN to clipboard. Cause: ${e}`);
										});
								} catch (e) {
									console.warn(e);
									console.warn(JSON.stringify(gameState.chessStudy, null, 2));
									host.notice(`Could not copy PGN to clipboard. Cause: ${e}`);
								}
							}}
							onSaveButtonClick={() => void onSaveButtonClick()}
							onDeleteButtonClick={(moveId) => {
								if (gameState.currentMove) {
									dispatch({
										type: 'DELETE_MOVE',
										moveId,
									});
								}
							}}
							onResetButtonClick={() => dispatch({ type: 'RESET' })}
							onFlipButtonClick={() => {
								setOrientation((current) => (current === 'white' ? 'black' : 'white'));
							}}
							onIncreaseMoveAnnotation={() =>
								dispatch({ type: 'EVALUATE_MOVE', direction: +1 })
							}
							onDecreaseMoveAnnotation={() =>
								dispatch({ type: 'EVALUATE_MOVE', direction: -1 })
							}
							onIncreasePositionEvaluation={() =>
								dispatch({ type: 'EVALUATE_POSITION', direction: +1 })
							}
							onDecreasePositionEvaluation={() =>
								dispatch({ type: 'EVALUATE_POSITION', direction: -1 })
							}
							onPromoteLine={() => dispatch({ type: 'PROMOTE_LINE' })}
							onDemoteLine={() => dispatch({ type: 'DEMOTE_LINE' })}
							onSearchDatabase={() => {
								try {
									host.notice("I'm afraid I can't do that Dave!");
								} catch (e) {
									host.notice(`Something is rotten in Denmark. Cause: ${e}`);
								}
							}}
							onSettingsButtonClick={() => {
								try {
									host.notice("I'm afraid I can't do that Dave!");
								} catch (e) {
									host.notice(`Something is rotten in Denmark. Cause: ${e}`);
								}
							}}
						/>
					</div>
				}
			</div>
			{!gameState.isCommentsHidden && (
				<CommentSection
					currentComment={currentComment}
					setComments={(comment: JSONContent) =>
						dispatch({ type: 'SYNC_COMMENT', comment: comment })
					}
					moveLabel={moveLabel}
					defaultOpen={viewComments}
					classification={
						gameState.currentMove
							? nags_annotation(
									gameState.chessStudyNags.getByMoveId(gameState.currentMove.moveId),
								)
							: null
					}
					onClassify={(classification: MoveAnnotation | null) => {
						dispatch({ type: 'SET_MOVE_ANNOTATION', classification });
					}}
					isLocked={/*isLocked*/ false}
				/>
			)}
		</div>
	);
};
