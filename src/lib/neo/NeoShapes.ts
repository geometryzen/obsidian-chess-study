import { DrawShape } from 'chessground/draw';

export class NeoShapes {
	readonly #shapes: Map<string, DrawShape[]>;
	constructor(shapes?: Map<string, DrawShape[]>) {
		if (shapes) {
			this.#shapes = new Map(shapes);
		} else {
			this.#shapes = new Map();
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
		value: DrawShape[],
		clone: boolean = false,
	): NeoShapes {
		if (clone) {
			const next = new NeoShapes(this.#shapes);
			return next.setByMoveId(moveId, value, false);
		} else {
			if (value) {
				this.#shapes.set(moveId, value);
			} else {
				if (this.hasByMoveId(moveId)) {
					this.#shapes.delete(moveId);
				}
			}
			return this;
		}
	}
	getByMoveId(moveId: string): DrawShape[] {
		if (this.hasByMoveId(moveId)) {
			return this.#shapes.get(moveId) as DrawShape[];
		} else {
			return [];
		}
	}
	hasByMoveId(moveId: string): boolean {
		return this.#shapes.has(moveId);
	}
}
