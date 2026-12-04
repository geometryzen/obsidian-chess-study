export class NeoNags {
	readonly #nags: Map<string, number[]>;
	constructor(nags?: Map<string, number[]>) {
		if (nags) {
			this.#nags = new Map(nags);
		} else {
			this.#nags = new Map();
		}
	}
	/**
	 *
	 * @param moveId
	 * @param value
	 * @param clone
	 * @returns
	 */
	setByMoveId(moveId: string, value: number[], clone: boolean = false): NeoNags {
		if (clone) {
			const next = new NeoNags(this.#nags);
			return next.setByMoveId(moveId, value, false);
		} else {
			if (value) {
				this.#nags.set(moveId, value);
			} else {
				if (this.hasByMoveId(moveId)) {
					this.#nags.delete(moveId);
				}
			}
			return this;
		}
	}
	getByMoveId(moveId: string): number[] {
		if (this.hasByMoveId(moveId)) {
			return this.#nags.get(moveId) as number[];
		} else {
			return [];
		}
	}
	hasByMoveId(moveId: string): boolean {
		return this.#nags.has(moveId);
	}
}
