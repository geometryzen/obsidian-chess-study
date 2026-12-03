import { JSONContent } from '@tiptap/react';

/**
 * The idea is to keep the comments separate from the moves so that the changes to the comments do not affect the moves.
 */
export class NeoComments {
	readonly #moveComments: Map<string, JSONContent>;
	constructor(moveComments?: Map<string, JSONContent>) {
		if (moveComments) {
			this.#moveComments = new Map(moveComments);
		} else {
			this.#moveComments = new Map();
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
			const next = new NeoComments(this.#moveComments);
			return next.setByMoveId(moveId, value, false);
		} else {
			if (value) {
				this.#moveComments.set(moveId, value);
			} else {
				if (this.hasByMoveId(moveId)) {
					this.#moveComments.delete(moveId);
				}
			}
			return this;
		}
	}
	getByMoveId(moveId: string): JSONContent | null {
		if (this.hasByMoveId(moveId)) {
			return this.#moveComments.get(moveId) as JSONContent;
		} else {
			return null;
		}
	}
	hasByMoveId(moveId: string): boolean {
		return this.#moveComments.has(moveId);
	}
}
