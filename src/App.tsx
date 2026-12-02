import './main.css';
import { ChessStudy } from './components/react/chess-study/ChessStudy';
import {
	ChessStudyAppConfig,
	ChessStudyHost,
} from './components/react/chess-study/ChessStudyHost';
import { ChessStudyPluginSettings } from './settings';
import { NeoStudy } from './lib/neo/NeoStudy';
import { JgnStudy } from './lib/jgn/JgnStudy';
import { ChessStudyLoader } from './components/react/chess-study/ChessStudyLoader';

class AppChessStudyHost implements ChessStudyHost {
	notice(message: string | DocumentFragment, duration?: number): void {
		alert(message);
	}
	parseBlockConfig(content: string): Partial<ChessStudyAppConfig> {
		const config: ChessStudyAppConfig = {
			boardColor: 'brown',
			boardOrientation: 'white',
			chessStudyId: '',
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
			repertoireId: void 0,
		};
		return config;
	}
	parse_user_config(
		settings: ChessStudyPluginSettings,
		content: string,
	): ChessStudyAppConfig {
		const config: ChessStudyAppConfig = {
			boardColor: 'brown',
			boardOrientation: 'white',
			chessStudyId: '',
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
			repertoireId: void 0,
		};
		return config;
	}
}

class AppChessStudyLoader implements ChessStudyLoader {
	createStudiesFolderIfNotExists(): Promise<void> {
		throw new Error('Method not implemented.');
	}
	loadNeoStudy(id: string): Promise<NeoStudy> {
		throw new Error('Method not implemented.');
	}
	async saveNeoStudy(model: NeoStudy, id?: string): Promise<string> {
		if (id) {
			return Promise.resolve(id);
		} else {
			return Promise.resolve('1234');
		}
	}
	saveJgnStudy(jgn: JgnStudy, id?: string): Promise<string> {
		throw new Error('Method not implemented.');
	}
}

function App() {
	const source = '';
	const host = new AppChessStudyHost();
	const settings: ChessStudyPluginSettings = {
		boardColor: 'brown',
		boardOrientation: 'white',
		chessStudyKind: 'game',
		completedPosition: '',
		disableCopy: false,
		disableNavigation: false,
		disableSave: false,
		initialPosition: 'begin',
		readOnly: false,
		showCoordinates: true,
		showEvaluation: false,
		viewComments: true,
	};
	const initialPosition = 'begin';
	const config: ChessStudyAppConfig = {
		boardColor: 'brown',
		boardOrientation: 'white',
		chessStudyKind: 'game',
		completedPosition: '',
		disableCopy: false,
		disableNavigation: false,
		disableSave: false,
		initialPosition: 'begin',
		readOnly: false,
		showCoordinates: true,
		showEvaluation: false,
		viewComments: true,
		chessStudyId: '',
		repertoireId: void 0,
	};
	const chessStudy: NeoStudy = new NeoStudy(
		null,
		[],
		{},
		null,
		'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
	);
	// const repertoire: NeoStudy=new NeoStudy(null,[],{},null,'')
	const studyLoader: ChessStudyLoader = new AppChessStudyLoader();

	return (
		<>
			<ChessStudy
				source={source}
				host={host}
				pluginSettings={settings}
				initialPos={initialPosition}
				config={config}
				chessStudy={chessStudy}
				repertoire={null}
				studyLoader={studyLoader}
			/>
		</>
	);
}

export default App;
