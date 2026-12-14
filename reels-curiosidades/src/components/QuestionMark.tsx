import {C, TITLE_FONT} from '../theme';

// Extrusão em tinta: dá o volume 2.5D de "adesivo grosso"
const EXTRUDE = Array.from({length: 7}, (_, i) => `0 ${(i + 1) * 4}px 0 ${C.ink}`).join(', ');

export const QuestionMark: React.FC<{x: number; y: number; scale: number; opacity?: number}> = ({
	x,
	y,
	scale,
	opacity = 1,
}) => (
	<div
		style={{
			position: 'absolute',
			left: x - 500,
			top: y - 500,
			width: 1000,
			height: 1000,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			scale: `${scale}`,
			opacity,
			fontFamily: TITLE_FONT,
			fontWeight: 800,
			fontSize: 900,
			lineHeight: 1,
			color: C.butter,
			textShadow: `${EXTRUDE}, 0 60px 80px rgba(26,26,26,0.14)`,
			WebkitTextStroke: `10px ${C.ink}`,
			paintOrder: 'stroke fill',
		}}
	>
		<span style={{translate: '0px -40px'}}>?</span>
	</div>
);
