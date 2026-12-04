import { describe, expect, test } from '@jest/globals';
import { nanoid } from 'nanoid';
import { NeoMove } from '../lib/neo/NeoMove';
import { dfsGeneratorRL } from '../lib/neo/dfsGeneratorRL';
import { get_variation_depth } from '../lib/neo/get_variation_depth';
import { NeoComments } from '../lib/neo/NeoComments';
import { NeoShapes } from '../lib/neo/NeoShapes';
import { NeoNags } from '../lib/neo/NeoNags';

describe('get_variation_depth', () => {
	test('variations', () => {
		const comments = new NeoComments();
		const nags = new NeoNags();
		const shapes = new NeoShapes();

		const e4_node = new NeoMove(
			'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
			'',
			'w',
			0,
			'e2',
			nanoid(),
			'q',
			'e4',
			'e4',
			null,
			null,
		);
		comments.setByMoveId(e4_node.moveId, null, false);
		nags.setByMoveId(e4_node.moveId, []);
		shapes.setByMoveId(e4_node.moveId, []);

		const d4_node = new NeoMove(
			'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
			'',
			'w',
			0,
			'd2',
			nanoid(),
			'q',
			'd4',
			'd4',
			null,
			null,
		);
		comments.setByMoveId(d4_node.moveId, null, false);
		nags.setByMoveId(d4_node.moveId, []);
		shapes.setByMoveId(d4_node.moveId, []);

		const Nf6_node = new NeoMove(
			'rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 1 2',
			'',
			'b',
			0,
			'g8',
			nanoid(),
			'q',
			'Nf6',
			'f6',
			null,
			null,
		);
		comments.setByMoveId(Nf6_node.moveId, null, false);
		nags.setByMoveId(Nf6_node.moveId, []);
		shapes.setByMoveId(Nf6_node.moveId, []);

		const Nf3_node = new NeoMove(
			'rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq - 1 1',
			'',
			'w',
			0,
			'g1',
			nanoid(),
			'q',
			'Nf3',
			'f3',
			null,
			null,
		);
		comments.setByMoveId(Nf3_node.moveId, null, false);
		nags.setByMoveId(Nf3_node.moveId, []);
		shapes.setByMoveId(Nf3_node.moveId, []);

		const e5_node = new NeoMove(
			'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
			'',
			'b',
			0,
			'e7',
			nanoid(),
			'q',
			'e5',
			'e5',
			null,
			null,
		);
		comments.setByMoveId(e5_node.moveId, null, false);
		nags.setByMoveId(e5_node.moveId, []);
		shapes.setByMoveId(e5_node.moveId, []);

		const d5_node = new NeoMove(
			'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
			'',
			'b',
			0,
			'd7',
			nanoid(),
			'q',
			'd5',
			'd5',
			null,
			null,
		);
		comments.setByMoveId(d5_node.moveId, null);
		nags.setByMoveId(d5_node.moveId, []);
		shapes.setByMoveId(d5_node.moveId, []);

		const b6_node = new NeoMove(
			'rnbqkbnr/p1pppppp/1p6/8/8/5N2/PPPPPPPP/RNBQKB1R w KQkq - 0 2',
			'',
			'b',
			0,
			'b7',
			nanoid(),
			'q',
			'b6',
			'b6',
			null,
			null,
		);
		comments.setByMoveId(b6_node.moveId, null);
		nags.setByMoveId(b6_node.moveId, []);
		shapes.setByMoveId(b6_node.moveId, []);

		const root = e4_node;
		root.right = d4_node;
		root.left = e5_node;
		d4_node.left = Nf6_node;
		d4_node.right = Nf3_node;
		e5_node.right = d5_node;
		Nf3_node.left = b6_node;

		const sans: string[] = [];
		const nodes = dfsGeneratorRL(root);
		for (const node of nodes) {
			sans.push(node.san);
		}

		expect(get_variation_depth(null, e5_node)).toBe(-1);
		expect(get_variation_depth(root, root)).toBe(0);
		expect(get_variation_depth(root, e5_node)).toBe(0);
		expect(get_variation_depth(root, d5_node)).toBe(1);
		expect(get_variation_depth(root, d4_node)).toBe(1);
		expect(get_variation_depth(root, Nf6_node)).toBe(1);
		expect(get_variation_depth(root, Nf3_node)).toBe(2);
		expect(get_variation_depth(root, b6_node)).toBe(2);
	});
});
