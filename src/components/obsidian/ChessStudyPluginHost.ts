import { App, Notice, parseYaml } from 'obsidian';
import { ChessStudyPluginSettings } from '../../settings';
import {
	ChessStudyAppConfig,
	ChessStudyHost,
} from '../react/chess-study/ChessStudyHost';

export class ChessStudyPluginHost implements ChessStudyHost {
	constructor(readonly app: App) {}
	/**
	 *
	 * @param message
	 * @param duration
	 */
	notice(message: string | DocumentFragment, duration?: number): void {
		new Notice(message, duration);
	}
	/**
	 *
	 * @param content
	 * @returns
	 */
	parseBlockConfig(content: string): Partial<ChessStudyAppConfig> {
		let parsed: unknown;

		try {
			parsed = parseYaml(content);
		} catch {
			throw Error('Something went wrong during parsing. :(');
		}

		return (parsed as Partial<ChessStudyAppConfig> | null) ?? {};
	}
	/**
	 *
	 * @param settings
	 * @param content
	 * @returns
	 */
	parse_user_config(
		settings: ChessStudyPluginSettings,
		content: string,
	): ChessStudyAppConfig {
		const chessStudyConfig: ChessStudyAppConfig = {
			...settings,
			chessStudyId: '',
		};

		try {
			return {
				...chessStudyConfig,
				...(parseYaml(content) as ChessStudyAppConfig),
			};
		} catch (e) {
			throw new Error('Something went wrong during parsing. :(', { cause: e });
		}
	}
}
