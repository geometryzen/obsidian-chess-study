import { JgnStudy } from '../../../lib/jgn/JgnStudy';
import { NeoComments } from '../../../lib/neo/NeoComments';
import { NeoStudy } from '../../../lib/neo/NeoStudy';

export interface ChessStudyLoader {
	createStudiesFolderIfNotExists(): Promise<void>;
	loadNeoStudy(id: string): Promise<{ model: NeoStudy; comments: NeoComments }>;
	saveNeoStudy(
		model: NeoStudy,
		comments: NeoComments,
		id?: string,
	): Promise<string>;
	saveJgnStudy(jgn: JgnStudy, id?: string): Promise<string>;
}
