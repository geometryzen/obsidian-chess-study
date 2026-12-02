import { ChessStudyPluginSettings } from '../../../settings';

export type ChessStudyAppConfig = ChessStudyPluginSettings & {
	chessStudyId: string;
};

export interface ChessStudyHost {
	notice(message: string | DocumentFragment, duration?: number): void;
	parseBlockConfig(content: string): Partial<ChessStudyAppConfig>;
	parse_user_config(
		settings: ChessStudyPluginSettings,
		content: string,
	): ChessStudyAppConfig;
}
