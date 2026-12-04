import { App, MarkdownRenderChild } from 'obsidian';
import * as React from 'react';
import * as ReactDOM from 'react-dom/client';
import { NeoComments } from '../../lib/neo/NeoComments';
import { NeoNags } from '../../lib/neo/NeoNags';
import { NeoShapes } from '../../lib/neo/NeoShapes';
import { NeoStudy } from '../../lib/neo/NeoStudy';
import { ChessStudyPluginSettings } from '../../settings';
import { ChessStudy } from '../react/chess-study/ChessStudy';
import { ChessStudyAppConfig } from '../react/chess-study/ChessStudyHost';
import { ChessStudyLoader } from '../react/chess-study/ChessStudyLoader';
import { ChessStudyPluginHost } from './ChessStudyPluginHost';

/**
 * This is not the Obsidian Plugin.
 * Instead it is an implementation that renders inside markdown.
 */
export class ChessStudyMarkdownRenderChild extends MarkdownRenderChild {
	root: ReactDOM.Root;
	source: string;
	readonly #host;
	app: App;
	settings: ChessStudyPluginSettings;
	readonly #chessStudy: NeoStudy;
	readonly #chessStudyComments: NeoComments;
	readonly #chessStudyNags: NeoNags;
	readonly #chessStudyShapes: NeoShapes;
	/**
	 * The optional repertoire that provides meta information for the chess study.
	 */
	readonly #repertoire: NeoStudy | null;
	readonly #repertoireComments: NeoComments;
	readonly #repertoireNags: NeoNags;
	readonly #repertoireShapes: NeoShapes;

	readonly #studyLoader: ChessStudyLoader;

	/**
	 * The constructor is called from the Obsidian Plugin onload method.
	 * We get to define the constructor because we call it, not Obsidian.
	 * @param containerEL
	 * @param source
	 * @param app
	 * @param settings
	 * @param chessStudy
	 * @param chessStudyComments
	 * @param chessStudyNags
	 * @param chessStudyShapes
	 * @param repertoire
	 * @param repertoireComments
	 * @param repertoireNags
	 * @param repertoireShapes
	 * @param studyLoader
	 */
	constructor(
		containerEL: HTMLElement,
		source: string,
		app: App,
		settings: ChessStudyPluginSettings,
		chessStudy: NeoStudy,
		chessStudyComments: NeoComments,
		chessStudyNags: NeoNags,
		chessStudyShapes: NeoShapes,
		repertoire: NeoStudy | null,
		repertoireComments: NeoComments,
		repertoireNags: NeoNags,
		repertoireShapes: NeoShapes,
		studyLoader: ChessStudyLoader,
	) {
		super(containerEL);
		this.source = source;
		this.app = app;
		this.#host = new ChessStudyPluginHost();
		this.settings = settings;
		this.#chessStudy = chessStudy;
		this.#chessStudyComments = chessStudyComments;
		this.#chessStudyNags = chessStudyNags;
		this.#chessStudyShapes = chessStudyShapes;
		this.#repertoire = repertoire;
		this.#repertoireComments = repertoireComments;
		this.#repertoireShapes = repertoireShapes;
		this.#repertoireNags = repertoireNags;
		this.#studyLoader = studyLoader;
	}

	/**
	 * @override
	 */
	onload(): void {
		// This is where we bootstrap React.
		this.root = ReactDOM.createRoot(this.containerEl);
		// This demonstrates that we can pass parsed configuration to the top-level React component.
		const config: ChessStudyAppConfig = this.#host.parse_user_config(
			this.settings,
			this.source,
		);
		// is there any reason why we have to pass in the source?
		// the StrictMode can cause events to be sent twice.
		// FIXME. Do I need to
		this.root.render(
			<ChessStudy
				source={this.source}
				host={this.#host}
				pluginSettings={this.settings}
				initialPos={config.initialPosition}
				config={config}
				chessStudy={this.#chessStudy}
				chessStudyComments={this.#chessStudyComments}
				chessStudyNags={this.#chessStudyNags}
				chessStudyShapes={this.#chessStudyShapes}
				repertoire={this.#repertoire}
				repertoireComments={this.#repertoireComments}
				repertoireNags={this.#repertoireNags}
				repertoireShapes={this.#repertoireShapes}
				studyLoader={this.#studyLoader}
			/>,
			/*
		this.root.render(
			<React.StrictMode>
				<ChessStudy
					source={this.source}
					app={this.app}
					pluginSettings={this.settings}
					initialPos={config.initialPosition}
					config={config}
					jgnStudy={this.#jgnStudy}
					neoStudy={this.#neoStudy}
					studyLoader={this.#studyLoader}
				/>
			</React.StrictMode>,
		*/
		);
	}

	/**
	 * @override
	 */
	onunload(): void {
		this.root.unmount();
	}
}
