import { JgnStudy } from '../../../lib/jgn/JgnStudy';
import { NeoStudy } from '../../../lib/neo/NeoStudy';

export interface ChessStudyLoader {
	createStudiesFolderIfNotExists(): Promise<void>;
	loadNeoStudy(id: string): Promise<NeoStudy>;
	saveNeoStudy(model: NeoStudy, id?: string): Promise<string>;
	saveJgnStudy(jgn: JgnStudy, id?: string): Promise<string>;
}
