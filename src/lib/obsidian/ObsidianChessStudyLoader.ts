import { nanoid } from 'nanoid';
import { DataAdapter, normalizePath } from 'obsidian';
import { ChessStudyLoader } from '../../components/react/chess-study/ChessStudyLoader';
import { ROOT_FEN } from '../chess-logic/ROOT_FEN';
import { JgnStudy } from '../jgn/JgnStudy';
import { NeoComments } from '../neo/NeoComments';
import { NeoStudy } from '../neo/NeoStudy';
import { jgn_from_neo } from '../transform/jgn_from_neo';
import { neo_from_jgn } from '../transform/neo_from_jgn';
import { NeoShapes } from '../neo/NeoShapes';
import { NeoNags } from '../neo/NeoNags';

interface UnwantedMoveProperties {
	before: string | undefined;
	captured: string | undefined;
	flags: string | undefined;
	lan: string | undefined;
	piece: string | undefined;
}

/**
 *
 */
export class ObsidianChessStudyLoader implements ChessStudyLoader {
	/**
	 * The adapter is an Obsidian thing.
	 */
	readonly #adapter: DataAdapter;
	readonly #studiesPath: string;

	constructor(adapter: DataAdapter, studiesPath: string) {
		this.#adapter = adapter;
		this.#studiesPath = studiesPath;
	}

	async saveNeoStudy(
		model: NeoStudy,
		comments: NeoComments,
		nags: NeoNags,
		shapes: NeoShapes,
		id?: string,
	): Promise<string> {
		const jgn = jgn_from_neo(model, comments, nags, shapes);
		return this.saveJgnStudy(jgn, id);
	}

	async saveJgnStudy(jgn: JgnStudy, id?: string): Promise<string> {
		const studyId = id || nanoid();

		const normalizedPath = normalizePath(`${this.#studiesPath}/${studyId}.json`);

		console.log(`Writing study to ${normalizedPath}`);

		await this.#adapter.write(normalizedPath, JSON.stringify(jgn, null, 2), {});

		return studyId;
	}

	async loadNeoStudy(id: string): Promise<{
		model: NeoStudy;
		comments: NeoComments;
		nags: NeoNags;
		shapes: NeoShapes;
	}> {
		const jgnStudy = await this.loadJgnStudy(id);
		return neo_from_jgn(jgnStudy);
	}

	async loadJgnStudy(id: string): Promise<JgnStudy> {
		/*
		console.lg(
			`Reading file from ${normalizePath(`${this.#studiesPath}/${id}.json`)}`,
		);
		*/

		const data = await this.#adapter.read(
			normalizePath(`${this.#studiesPath}/${id}.json`),
		);

		const jgnStudy = JSON.parse(data) as JgnStudy;

		// Perform conversions based upon version or otherwise.
		const moves = jgnStudy.moves;
		for (let i = 0; i < moves.length; i++) {
			const move = moves[i];
			if (!Array.isArray(move.nags)) {
				move.nags = [];
			}
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const x = move as any as UnwantedMoveProperties;
			if (x.before) {
				x.before = void 0;
			}
			if (x.captured) {
				x.captured = void 0;
			}
			if (x.flags) {
				x.flags = void 0;
			}
			if (x.lan) {
				x.lan = void 0;
			}
			if (x.piece) {
				x.piece = void 0;
			}
		}

		// Make sure data is compatible with version 0.0.1.
		if (!jgnStudy.rootFEN) {
			return { ...jgnStudy, rootFEN: ROOT_FEN };
		}

		return jgnStudy;
	}

	async createStudiesFolderIfNotExists(): Promise<void> {
		const folderExists = await this.#adapter.exists(this.#studiesPath);

		if (!folderExists) {
			// console.lg(`Creating studies folder at: ${this.#studiesPath}`);
			await this.#adapter.mkdir(this.#studiesPath);
		}
	}
}
