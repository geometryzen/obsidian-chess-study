import { Chess as ChessPosition, Move } from 'chess.js';
import { Api as ChessView } from 'chessground/api';
import { DrawShape } from 'chessground/draw';
import { deserializePreOrder } from '../../lib/neo/deserializePreOrder.js';
import { ensure_target_moves } from '../../lib/neo/ensure_target_moves.js';
import { first_neo_move } from '../../lib/neo/first_neo_move.js';
import { get_move_by_id } from '../../lib/neo/get_move_by_id.js';
import { get_next_move } from '../../lib/neo/get_next_move.js';
import { get_target_move } from '../../lib/neo/get_target_move.js';
import { get_variation_next } from '../../lib/neo/get_variation_next.js';
import { NeoMove } from '../../lib/neo/NeoMove.js';
import { NeoStudy } from '../../lib/neo/NeoStudy.js';
import { rightmost_node } from '../../lib/neo/rightmost_node.js';
import { serializePreOrder } from '../../lib/neo/serializePreOrder.js';
import { display_relative_move } from '../../lib/ui-state/display_relative_move.js';
import { update_board_view_from_position } from '../../lib/ui-state/update_board_view_from_position.js';
import { ChessStudyEventHandler } from './ChessStudyEventHandler.js';
import { ensure_move_is_neo_move_or_variation } from './ensure_move_is_neo_move_or_variation.js';
import { GameState } from './GameState.js';
import { move_from_user_move } from './move_from_user_move.js';

export class GameChessStudyEventHandler implements ChessStudyEventHandler {
	readonly #chessView: ChessView | null;
	readonly #setChessLogic: React.Dispatch<React.SetStateAction<ChessPosition>>;
	constructor(
		chessView: ChessView | null,
		setChessLogic: React.Dispatch<React.SetStateAction<ChessPosition>>,
	) {
		this.#chessView = chessView;
		this.#setChessLogic = setChessLogic;
	}
	/**
	 * @override
	 */
	setInitialState(
		state: Pick<GameState, 'isNotationHidden'>,
		currentMove: NeoMove,
		study: NeoStudy,
	): void {
		state.isNotationHidden = false;
		if (!this.#chessView) return;
		if (currentMove) {
			// This seems to cause rendering problems (too may re-renders)
			// const move = getMoveById(study.moves, currentMove.moveId);
			// updateView(this.#chessView, this.#setChessLogic, move.after);
		}
	}
	/**
	 * @override
	 */
	gotoNextMove(state: Readonly<GameState>): NeoMove | null {
		if (!this.#chessView) return null;
		// We mutate the state so it cannot be readonly
		return display_relative_move(state, this.#chessView, this.#setChessLogic, {
			offset: 1,
		});
	}
	/**
	 * @override
	 */
	gotoPrevMove(state: Readonly<GameState>): NeoMove | null {
		if (!this.#chessView) return null;
		// Why do we update the currentMove going backwards but not going forwards?
		return display_relative_move(state, this.#chessView, this.#setChessLogic, {
			offset: -1,
		});
	}
	/**
	 * @override
	 */
	gotoMove(state: Readonly<GameState>, moveId: string): NeoMove | null {
		if (!this.#chessView) return null;

		const neoMove: NeoMove = get_move_by_id(state.chessStudy, moveId);
		const pos = new ChessPosition(neoMove.after);
		this.#setChessLogic(pos);
		update_board_view_from_position(this.#chessView, pos);
		return neoMove;
	}
	/**
	 * @override
	 *
	 * @param state
	 * @param m The played move that comes from the user.
	 */
	playMove(state: GameState, m: Move): void {
		try {
			if (state.currentMove) {
				// Dereference the currentMove. In future we might grab it directly.
				const current_move = get_move_by_id(
					state.chessStudy,
					state.currentMove.moveId,
				);
				// console.lg('move', move.san);
				const next_move = get_next_move(current_move);
				if (next_move) {
					// console.lg('next_move', next_move.san);
					let candidate: NeoMove | null = next_move;
					while (candidate) {
						// console.lg('candidate', candidate.san);
						if (candidate.san === m.san) {
							state.currentMove = candidate;
							return;
						}
						candidate = get_variation_next(candidate);
					}
					// The move will be added as a variation of the next move.
					const parent = rightmost_node(next_move);
					parent.right = move_from_user_move(m, null, null);
					state.currentMove = parent.right;
				} else {
					// The move will be added as the next Main Line move
					const new_move = move_from_user_move(m, null, null);
					const target = get_move_by_id(state.chessStudy, state.currentMove.moveId);
					target.left = new_move;
					state.currentMove = new_move;
				}
			} else {
				// console.lg('There is no current move');
				if (state.chessStudy.root === null) {
					// console.lg('The root is null');
					const move = move_from_user_move(m, null, null);
					state.chessStudy = state.chessStudy.setRoot(move);
					state.currentMove = move;
				} else {
					// console.lg('The root is defined');
					const first_move = first_neo_move(state.chessStudy) as NeoMove;
					state.currentMove = ensure_move_is_neo_move_or_variation(m, first_move);
				}
			}
		} finally {
			if (state.chessStudy.root) {
				// console.lg('serialize and deserialize');
				// This is an aggressive hack to try to demonstrate that useMemo is a problem
				// if we mutate the tree such that a change is not detected.
				const newStudy = new NeoStudy(
					state.chessStudy.comment,
					state.chessStudy.shapes,
					state.chessStudy.headers,
					deserializePreOrder(serializePreOrder(state.chessStudy.root)),
					state.chessStudy.rootFEN,
				);
				if (state.currentMove) {
					state.currentMove = get_move_by_id(newStudy, state.currentMove.moveId);
				}
				state.chessStudy = newStudy;
				state.repertoire = ensure_target_moves(state.chessStudy, state.repertoire);
			}
		}
	}
	/**
	 * @override
	 */
	reset(state: GameState): void {
		// Do nothing
	}
	/**
	 * @override
	 */
	shapes(state: GameState): DrawShape[] {
		const currentRepertoireMove = get_target_move(
			state.currentMove,
			state.chessStudy,
			state.repertoire,
			null,
		);
		if (currentRepertoireMove) {
			return state.repertoireShapes.getByMoveId(currentRepertoireMove.moveId);
		} else {
			if (state.currentMove) {
				return state.chessStudyShapes.getByMoveId(state.currentMove.moveId);
			} else {
				return state.chessStudy.shapes;
			}
		}
	}
}
