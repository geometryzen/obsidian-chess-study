import { JSONContent } from '@tiptap/react';

/**
 * The idea is to keep the comments separate from the moves so that the changes to the comments do not affect the moves.
 */
export class NeoComments {
	readonly #comments: Map<string, JSONContent>;
	constructor(comments?: Map<string, JSONContent>) {
		if (comments) {
			this.#comments = new Map(comments);
		} else {
			this.#comments = new Map();
		}
	}
	/**
	 *
	 * @param moveId
	 * @param value
	 * @param clone
	 * @returns
	 */
	setByMoveId(
		moveId: string,
		value: JSONContent | null,
		clone: boolean = false,
	): NeoComments {
		if (clone) {
			const next = new NeoComments(this.#comments);
			return next.setByMoveId(moveId, value, false);
		} else {
			if (value) {
				this.#comments.set(moveId, value);
			} else {
				if (this.hasByMoveId(moveId)) {
					this.#comments.delete(moveId);
				}
			}
			return this;
		}
	}
	getByMoveId(moveId: string): JSONContent | null {
		if (this.hasByMoveId(moveId)) {
			return this.#comments.get(moveId) as JSONContent;
		} else {
			return null;
		}
	}
	hasByMoveId(moveId: string): boolean {
		return this.#comments.has(moveId);
	}
}
