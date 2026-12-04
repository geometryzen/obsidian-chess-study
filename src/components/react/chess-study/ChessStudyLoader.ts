import { JgnStudy } from '../../../lib/jgn/JgnStudy';
import { NeoComments } from '../../../lib/neo/NeoComments';
import { NeoNags } from '../../../lib/neo/NeoNags';
import { NeoShapes } from '../../../lib/neo/NeoShapes';
import { NeoStudy } from '../../../lib/neo/NeoStudy';

export interface ChessStudyLoader {
	createStudiesFolderIfNotExists(): Promise<void>;
	loadNeoStudy(id: string): Promise<{
		model: NeoStudy;
		comments: NeoComments;
		nags: NeoNags;
		shapes: NeoShapes;
	}>;
	saveNeoStudy(
		model: NeoStudy,
		comments: NeoComments,
		nags: NeoNags,
		shapes: NeoShapes,
		id?: string,
	): Promise<string>;
	saveJgnStudy(jgn: JgnStudy, id?: string): Promise<string>;
}
