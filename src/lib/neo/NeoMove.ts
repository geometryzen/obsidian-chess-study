import {
	annotate_move_qmark,
	annotate_move_qmark_qmark,
	annotate_move_qmark_xclam,
	annotate_move_xclam,
	annotate_move_xclam_qmark,
	annotate_move_xclam_xclam,
	contains_nag,
	decrease_move_evaluation,
	increase_move_evaluation,
	NAG_qmark,
	NAG_qmark_qmark,
	NAG_qmark_xclam,
	NAG_xclam,
	NAG_xclam_qmark,
	NAG_xclam_xclam,
	remove_move_annotations,
} from '../NumericAnnotationGlyphs';
import { is_shallow_arrays_equal } from '../lang/is_shallow_arrays_equal';

export class NeoMove {
	/**
	 * The position in FEN notation after this move was made.
	 */
	readonly after: string;
	/**
	 * The time on the clock after this move was made.
	 */
	readonly clock: string | undefined;
	/**
	 * The color of the piece that was moved.
	 */
	readonly color: 'w' | 'b';
	/**
	 * The evaluation of the position after this move has been made.
	 */
	readonly evaluation: number | undefined;
	/**
	 * The departure square of the move.
	 */
	readonly from: string;
	/**
	 * A unique identifier for the move.
	 */
	readonly moveId: string;
	/**
	 * The Numeric Annotation Glyphs.
	 */
	nags: number[];
	/**
	 * The promotion choice for this move.
	 */
	readonly promotion: 'b' | 'p' | 'n' | 'r' | 'q' | 'k' | undefined;
	/**
	 * The Standard Algebraic Notation for this move.
	 */
	readonly san: string;
	/**
	 * The desination square of this move.
	 */
	readonly to: string;
	/**
	 * The left leg of the tree is the next move.
	 */
	left: NeoMove | null;
	/**
	 * The right leg of the tree is the next variation.
	 */
	right: NeoMove | null;
	constructor(
		/**
		 * The position in FEN notation after this move was made.
		 */
		after: string,
		/**
		 * The time on the clock after this move was made.
		 */
		clock: string | undefined,
		/**
		 * The color of the piece that was moved.
		 */
		color: 'w' | 'b',
		/**
		 * The evaluation of the position after this move has been made.
		 */
		evaluation: number | undefined,
		/**
		 * The departure square of the move.
		 */
		from: string,
		/**
		 * A unique identifier for the move.
		 */
		id: string,
		/**
		 * The Numeric Annotation Glyphs.
		 */
		nags: number[],
		/**
		 * The promotion choice for this move.
		 */
		promotion: 'b' | 'p' | 'n' | 'r' | 'q' | 'k' | undefined,
		/**
		 * The Standard Algebraic Notation for this move.
		 */
		san: string,
		/**
		 * The desination square of this move.
		 */
		to: string,
		/**
		 * The move that follows this move.
		 */
		left: NeoMove | null,
		/**
		 * A variation or alternative to this move.
		 */
		right: NeoMove | null,
	) {
		this.after = after;
		this.clock = clock;
		this.color = color;
		this.evaluation = evaluation;
		this.from = from;
		this.moveId = id;
		this.nags = nags;
		this.promotion = promotion;
		this.san = san;
		this.to = to;
		this.left = left;
		this.right = right;
	}
	annotateXclamXclam(): void {
		if (contains_nag(this.nags, NAG_xclam_xclam)) {
			return;
		} else {
			this.nags = annotate_move_xclam_xclam(this.nags);
		}
	}
	annotateXclam(): NeoMove {
		if (contains_nag(this.nags, NAG_xclam)) {
			return this;
		} else {
			const nags = annotate_move_xclam(this.nags);
			return this.cloneWithNags(nags);
		}
	}
	annotateXclamQmark(): NeoMove {
		if (contains_nag(this.nags, NAG_xclam_qmark)) {
			return this;
		} else {
			const nags = annotate_move_xclam_qmark(this.nags);
			return this.cloneWithNags(nags);
		}
	}
	annotateQmarkXclam(): NeoMove {
		if (contains_nag(this.nags, NAG_qmark_xclam)) {
			return this;
		} else {
			const nags = annotate_move_qmark_xclam(this.nags);
			return this.cloneWithNags(nags);
		}
	}
	annotateQmark(): NeoMove {
		if (contains_nag(this.nags, NAG_qmark)) {
			return this;
		} else {
			const nags = annotate_move_qmark(this.nags);
			return this.cloneWithNags(nags);
		}
	}
	annotateQmarkQmark(): NeoMove {
		if (contains_nag(this.nags, NAG_qmark_qmark)) {
			return this;
		} else {
			const nags = annotate_move_qmark_qmark(this.nags);
			return this.cloneWithNags(nags);
		}
	}
	increaseMoveAnnotation(): void {
		const nags = increase_move_evaluation(this.nags);
		if (is_shallow_arrays_equal(nags, this.nags)) {
			return;
		} else {
			this.nags = nags;
		}
	}
	decreaseMoveAnnotation(): void {
		const nags = decrease_move_evaluation(this.nags);
		if (is_shallow_arrays_equal(nags, this.nags)) {
			return;
		} else {
			this.nags = nags;
		}
	}
	removeMoveAnnotation(): NeoMove {
		const nags = remove_move_annotations(this.nags);
		if (is_shallow_arrays_equal(nags, this.nags)) {
			return this;
		} else {
			return this.cloneWithNags(nags);
		}
	}
	cloneWithNags(nags: number[]): NeoMove {
		return new NeoMove(
			this.after,
			this.clock,
			this.color,
			this.evaluation,
			this.from,
			this.moveId,
			nags,
			this.promotion,
			this.san,
			this.to,
			this.left,
			this.right,
		);
	}
}
