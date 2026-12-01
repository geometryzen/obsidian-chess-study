export type BoardOrientation = 'white' | 'black';

/** The way round the board is played from a given side. */
export const orientationFor = (color: 'w' | 'b'): BoardOrientation =>
	color === 'b' ? 'black' : 'white';

export const initialOrientation = ({
	blockOrientation,
	// playerColor,
	defaultOrientation,
}: {
	blockOrientation: unknown;
	// playerColor: 'w' | 'b' | undefined;
	defaultOrientation: BoardOrientation;
}): BoardOrientation => {
	if (blockOrientation === 'white' || blockOrientation === 'black')
		return blockOrientation;
	return defaultOrientation;
	// return playerColor ? orientationFor(playerColor) : defaultOrientation;
};
