import {PenCap} from '../objects/PenCap';
import {JeansIcon} from '../objects/JeansIcon';
import {ToastIcon} from '../objects/ToastIcon';
import {C, TITLE_FONT} from '../theme';

/** Os 3 objetos da abertura/fechamento. Base alinhada no "chão" (y = FLOOR). */
export const FLOOR = 1350;
export const ROW_X = [212, 540, 862] as const;

export const ITEMS = [
	{w: 146, h: (146 * 700) / 240, el: <PenCap width={146} />},
	{w: 290, h: (290 * 340) / 260, el: <JeansIcon width={290} />},
	{w: 272, h: (272 * 272) / 260, el: <ToastIcon width={272} />},
] as const;

export type ItemState = {
	x: number; // centro x
	y: number; // base (pé do objeto)
	rot: number;
	scale: number;
	opacity: number;
	shadow: number; // 0..1, sombra de contato
};

export const Lineup: React.FC<{states: ItemState[]}> = ({states}) => (
	<>
		{states.map((s, i) => (
			<div
				key={`sh${i}`}
				style={{
					position: 'absolute',
					left: ROW_X[i] - 150,
					top: FLOOR - 24,
					width: 300,
					height: 60,
					borderRadius: '50%',
					background: 'radial-gradient(closest-side, rgba(26,26,26,0.22), rgba(26,26,26,0))',
					opacity: s.shadow,
					scale: `${0.6 + 0.4 * s.shadow}`,
				}}
			/>
		))}
		{states.map((s, i) => (
			<div
				key={i}
				style={{
					position: 'absolute',
					left: s.x - ITEMS[i].w / 2,
					top: s.y - ITEMS[i].h,
					width: ITEMS[i].w,
					height: ITEMS[i].h,
					transformOrigin: '50% 80%',
					rotate: `${s.rot}deg`,
					scale: `${s.scale}`,
					opacity: s.opacity,
				}}
			>
				{ITEMS[i].el}
			</div>
		))}
	</>
);

/** Selo numerado (1, 2, 3) para facilitar o comentário no fechamento */
export const NumberBadge: React.FC<{n: number; x: number; y: number; scale: number}> = ({n, x, y, scale}) => (
	<div
		style={{
			position: 'absolute',
			left: x - 52,
			top: y - 52,
			width: 104,
			height: 104,
			borderRadius: '50%',
			backgroundColor: C.butter,
			border: `6px solid ${C.ink}`,
			boxShadow: `0 8px 0 ${C.ink}`,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			fontFamily: TITLE_FONT,
			fontWeight: 800,
			fontSize: 64,
			color: C.ink,
			scale: `${scale}`,
			opacity: scale > 0.01 ? 1 : 0,
		}}
	>
		<span style={{translate: '0px -3px'}}>{n}</span>
	</div>
);
