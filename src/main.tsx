import {
	App,
	Editor,
	Notice,
	Platform,
	Plugin,
	PluginManifest,
	normalizePath,
} from 'obsidian';
import { ChessStudyInsertModal } from './components/obsidian/ChessStudyInsertModal';
import { ChessStudyMarkdownRenderChild } from './components/obsidian/ChessStudyMarkdownRenderChild';
import { ChessStudyPluginSettingsTab } from './components/obsidian/ChessStudyPluginSettingsTab';

// these styles must be imported somewhere
import 'chessground/assets/chessground.base.css';
import 'chessground/assets/chessground.brown.css';
import 'chessground/assets/chessground.cburnett.css';
import '../assets/board/green.css';
import '../assets/board/themes.css';
import { ChessStudyPluginHost } from './components/obsidian/ChessStudyPluginHost';
import { DEFAULT_CHESS_STUDY_PLUGIN_SETTINGS } from './components/obsidian/DEFAULT_CHESS_STUDY_PLUGIN_SETTINGS';
import { ChessStudyHost } from './components/react/chess-study/ChessStudyHost';
import { ChessStudyLoader } from './components/react/chess-study/ChessStudyLoader';
import { shutdownEngine } from './components/react/evaluation-bar/engine';
import { ROOT_FEN } from './lib/chess-logic/ROOT_FEN';
import {
	CHESS_STUDY_KIND_GAME,
	CHESS_STUDY_KIND_MEMORIZE,
	CHESS_STUDY_KIND_PUZZLE,
	CHESS_STUDY_KIND_YAML_NAME,
	ChessStudyKind,
} from './lib/config/ChessStudyKind';
import {
	COMPLETED_POSITION_YAML_NAME,
	CompletedPosition,
} from './lib/config/CompletedPosition';
import {
	INITIAL_POSITION_YAML_NAME,
	InitialPosition,
} from './lib/config/InitialPosition';
import { JgnStudy } from './lib/jgn/JgnStudy';
import { ensure_target_moves } from './lib/neo/ensure_target_moves';
import { NeoComments } from './lib/neo/NeoComments';
import { NeoNags } from './lib/neo/NeoNags';
import { NeoShapes } from './lib/neo/NeoShapes';
import { ObsidianChessStudyLoader } from './lib/obsidian/ObsidianChessStudyLoader';
import { compile_pgn_or_fen } from './lib/parsing/compile_pgn_or_fen';
import './main.css';
import { BoardOrientation, ChessStudyPluginSettings } from './settings';

const CHESSSTUDY_ID_YAML_NAME = 'chessStudyId';
const REPERTOIRE_ID_YAML_NAME = 'repertoireId';
const SPACE = ' ';

// TODO:
// 1) Allow to show the root position
// 2) Display correct move after removing the last move

export default class ChessStudyPlugin extends Plugin {
	settings: ChessStudyPluginSettings;
	readonly #host: ChessStudyHost;
	#studyLoader: ChessStudyLoader;
	readonly #studiesPath = normalizePath(
		`${this.app.vault.configDir}/plugins/${this.manifest.id}/studies/`,
	);

	constructor(app: App, manifest: PluginManifest) {
		super(app, manifest);
		this.#host = new ChessStudyPluginHost();
		// Initializing the settings keeps the compiler happy.
		// The settings will be loaded asynchronously in the onload() method.
		this.settings = {
			boardOrientation: 'white',
			boardColor: 'brown',
			chessStudyKind: 'game',
			completedPosition: '',
			disableCopy: false,
			disableNavigation: false,
			disableSave: false,
			initialPosition: '',
			readOnly: false,
			showCoordinates: true,
			showEvaluation: false,
			viewComments: true,
		};
	}

	/**
	 * @override
	 */
	async onload(): Promise<void> {
		// Load Settings.
		await this.loadSettings();

		// Register Data Adapter.
		this.#studyLoader = new ObsidianChessStudyLoader(
			this.app.vault.adapter,
			this.#studiesPath,
		);

		if (!Platform.isMobile) {
			await this.#studyLoader.createStudiesFolderIfNotExists();
			// TODO
			// await this.runMigrations();
		}

		// Add settings tab.
		this.addSettingTab(new ChessStudyPluginSettingsTab(this.app, this));

		if (!Platform.isMobile) {
			this.registerEditingCommands();
		}

		// Add chess study code block processor
		this.registerMarkdownCodeBlockProcessor(
			'chessStudy',
			async (source, el, ctx) => {
				const { chessStudyId, repertoireId } = this.#host.parse_user_config(
					this.settings,
					source,
				);

				if (!chessStudyId.trim().length) {
					return new Notice(
						"No chessStudyId parameter found, please add one manually if the file already exists or add it via the 'Insert PGN-Editor at cursor position' command.",
						0,
					);
				}

				try {
					const {
						model: chessStudy,
						comments: chessStudyComments,
						nags: chessStudyNags,
						shapes: chessStudyShapes,
					} = await this.#studyLoader.loadNeoStudy(chessStudyId);

					// If there is a repertoire specified, load that as well.
					if (typeof repertoireId === 'string' && repertoireId.trim().length > 0) {
						try {
							const {
								model: repertoireLoaded,
								comments: repertoireComments,
								nags: repertoireNags,
								shapes: repertoireShapes,
							} = await this.#studyLoader.loadNeoStudy(repertoireId);

							const repertoire = ensure_target_moves(chessStudy, repertoireLoaded);

							ctx.addChild(
								new ChessStudyMarkdownRenderChild(
									el,
									source,
									this.app,
									this.settings,
									chessStudy,
									chessStudyComments,
									chessStudyNags,
									chessStudyShapes,
									repertoire,
									repertoireComments,
									repertoireNags,
									repertoireShapes,
									this.#studyLoader,
								),
							);
						} catch (e) {
							new Notice(
								`There was an error while trying to load the repertoire file ${repertoireId}.json. You can check the plugin folder if the file exist and if not add one via the 'Insert PGN-Editor at cursor position' command. Cause: ${e}`,
								0,
							);
						}
					} else {
						ctx.addChild(
							new ChessStudyMarkdownRenderChild(
								el,
								source,
								this.app,
								this.settings,
								chessStudy,
								chessStudyComments,
								chessStudyNags,
								chessStudyShapes,
								null,
								new NeoComments(),
								new NeoNags(),
								new NeoShapes(),
								this.#studyLoader,
							),
						);
					}
				} catch (e) {
					new Notice(
						`There was an error while trying to load the chessStudy file ${chessStudyId}.json. You can check the plugin folder if the file exist and if not add one via the 'Insert PGN-Editor at cursor position' command. Cause: ${e}`,
						0,
					);
				}
			},
		);

		// console.lg('Chess Study Plugin successfully loaded');
	}

	private registerEditingCommands() {
		// Add command
		this.addCommand({
			id: 'insert-chess-study',
			name: 'Insert FEN/PGN-Editor at cursor position',
			editorCallback: (editor: Editor) => {
				const cursorPosition = editor.getCursor();

				const onSubmit = async (
					chessString: string | undefined,
					boardOrientation: BoardOrientation,
					disableCopy: boolean,
					disableNavigation: boolean,
					disableSave: boolean,
					initialPosition: InitialPosition,
					completedPosition: CompletedPosition,
					readOnly: boolean,
					showEvaluation: boolean,
					chessStudyKind: ChessStudyKind,
					viewComments: boolean,
				) => {
					try {
						const chessStringTrimmed = chessString?.trim() ?? '';
						const chessStringOrStartPos =
							chessStringTrimmed.length > 0 ? chessStringTrimmed : ROOT_FEN;

						const jgnStudy: JgnStudy = compile_pgn_or_fen(chessStringOrStartPos);

						await this.#studyLoader.createStudiesFolderIfNotExists();

						const id = await this.#studyLoader.saveJgnStudy(jgnStudy);

						const BACKTICKS = '```';
						const parts: string[] = [];
						switch (chessStudyKind) {
							case CHESS_STUDY_KIND_PUZZLE:
							case CHESS_STUDY_KIND_MEMORIZE: {
								// The first instance of the chess study is the puzzle.
								parts.push(`${BACKTICKS}chessStudy`);
								parts.push(`${CHESSSTUDY_ID_YAML_NAME}: ${id}`);
								parts.push(`${REPERTOIRE_ID_YAML_NAME}:${SPACE}`);
								parts.push(`${CHESS_STUDY_KIND_YAML_NAME}: ${chessStudyKind}`);
								parts.push(`${INITIAL_POSITION_YAML_NAME}: ${initialPosition}`);
								parts.push(`${COMPLETED_POSITION_YAML_NAME}: ${completedPosition}`);
								parts.push(`boardOrientation: ${boardOrientation}`);
								// Having copy makes it easier to check against a chess engine.
								parts.push('disableCopy: false');
								parts.push('disableNavigation: true');
								parts.push('disableSave: true');
								parts.push(`readOnly: true`);
								parts.push(`showEvaluation: false`);
								parts.push(`viewComments: false`);
								parts.push(BACKTICKS);
								// Using spaced repetition Question Mark as separator.
								parts.push('?');
								// The second instance of the chess study is the solution, which is fully editable.
								parts.push(`${BACKTICKS}chessStudy`);
								parts.push(`${CHESSSTUDY_ID_YAML_NAME}: ${id}`);
								parts.push(`${REPERTOIRE_ID_YAML_NAME}:${SPACE}`);
								parts.push(`${CHESS_STUDY_KIND_YAML_NAME}: ${CHESS_STUDY_KIND_GAME}`);
								parts.push(`${INITIAL_POSITION_YAML_NAME}: ${initialPosition}`);
								parts.push(`${COMPLETED_POSITION_YAML_NAME}: ${completedPosition}`);
								parts.push(`boardOrientation: ${boardOrientation}`);
								parts.push(`disableCopy: false`);
								parts.push(`disableNavigation: false`);
								parts.push(`disableSave: false`);
								parts.push(`readOnly: false`);
								// We don't want evaluation to be shown the first time that we encounter a puzzle.
								parts.push(`showEvaluation: false`);
								parts.push(`viewComments: true`);
								parts.push(BACKTICKS);
								break;
							}
							default: {
								parts.push(`${BACKTICKS}chessStudy`);
								parts.push(`${CHESSSTUDY_ID_YAML_NAME}: ${id}`);
								parts.push(`${REPERTOIRE_ID_YAML_NAME}:${SPACE}`);
								parts.push(`${CHESS_STUDY_KIND_YAML_NAME}: ${chessStudyKind}`);
								parts.push(`${INITIAL_POSITION_YAML_NAME}: ${initialPosition}`);
								parts.push(`${COMPLETED_POSITION_YAML_NAME}: ${completedPosition}`);
								parts.push(`boardOrientation: ${boardOrientation}`);
								parts.push(`disableCopy: ${disableCopy ? 'true' : 'false'}`);
								parts.push(
									`disableNavigation: ${disableNavigation ? 'true' : 'false'}`,
								);
								parts.push(`disableSave: ${disableSave ? 'true' : 'false'}`);
								parts.push(`readOnly: ${readOnly ? 'true' : 'false'}`);
								parts.push(`viewComments: ${viewComments ? 'true' : 'false'}`);
								parts.push(BACKTICKS);
							}
						}
						editor.replaceRange(parts.join('\n'), cursorPosition);
					} catch (e) {
						new Notice(
							`Oops?? There was an error during PGN parsing. Cause: ${e}`,
							0,
						);
					}
				};

				new ChessStudyInsertModal(this.app, onSubmit).open();
			},
		});
	}

	/**
	 * @override
	 */
	onunload(): void {
		// console.lg('Chess Study Plugin successfully unloaded');
		shutdownEngine();
	}

	async loadSettings(): Promise<void> {
		this.settings = Object.assign(
			{},
			DEFAULT_CHESS_STUDY_PLUGIN_SETTINGS,
			await this.loadData(),
		) as ChessStudyPluginSettings;
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}
}
