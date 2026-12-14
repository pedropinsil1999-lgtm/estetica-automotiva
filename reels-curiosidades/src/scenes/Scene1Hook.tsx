import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Caption} from '../components/Caption';
import {FLOOR, ItemState, Lineup, ROW_X} from '../components/Lineup';
import {QuestionMark} from '../components/QuestionMark';
import {CLAMP, EASE, SPRING} from '../theme';
import {DUR, T1} from '../timeline';

/** Estados do "?" compartilhados com a Cena 5 (o loop depende deles) */
export const Q_BIG = {x: 540, y: 930, scale: 1} as const;
export const Q_SMALL = {x: 540, y: 735, scale: 0.36} as const;

// de onde cada objeto "nasce" antes de se organizar lado a lado
const SCATTER = [
	{x: 380, y: 1120, rot: -16},
	{x: 720, y: 980, rot: 12},
	{x: 530, y: 1420, rot: -9},
];

/** CENA 1 · GANCHO (0s a 3s) */
export const Scene1Hook: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	// "?" sai do centro gigante e sobe para cima da fileira
	const q = spring({frame: frame - T1.qShrink, fps, config: SPRING.glide});
	const pulse =
		frame < T1.pulseFrom
			? 0
			: (1 - Math.cos(((frame - T1.pulseFrom) / 24) * 2 * Math.PI)) / 2;

	const states: ItemState[] = [0, 1, 2].map((i) => {
		const p = spring({frame: frame - T1.objPop[i], fps, config: SPRING.bouncy});
		const g = spring({frame: frame - T1.objGlide[i], fps, config: SPRING.glide});
		const bob = frame > 40 ? Math.sin(((frame - 40 + i * 9) / 46) * 2 * Math.PI) * 6 : 0;
		return {
			x: interpolate(g, [0, 1], [SCATTER[i].x, ROW_X[i]]),
			y: interpolate(g, [0, 1], [SCATTER[i].y, FLOOR]) - bob,
			rot: interpolate(g, [0, 1], [SCATTER[i].rot, 0]),
			scale: frame < T1.objPop[i] ? 0 : interpolate(p, [0, 1], [0.6, 1]),
			opacity: interpolate(frame - T1.objPop[i], [0, 3], [0, 1], CLAMP),
			shadow: g,
		};
	});

	return (
		<AbsoluteFill>
			{/* câmera: push-in contínuo, começa parada em 1.0 (casa com o fim da Cena 5) */}
			<AbsoluteFill
				style={{
					scale: `${interpolate(frame, [0, DUR.hook], [1, 1.05], {...CLAMP, easing: EASE.inOut})}`,
					transformOrigin: '540px 1000px',
				}}
			>
				<QuestionMark
					x={interpolate(q, [0, 1], [Q_BIG.x, Q_SMALL.x])}
					y={interpolate(q, [0, 1], [Q_BIG.y, Q_SMALL.y])}
					scale={interpolate(q, [0, 1], [Q_BIG.scale, Q_SMALL.scale]) * (1 + 0.07 * pulse)}
				/>
				<Lineup states={states} />
			</AbsoluteFill>

			<Caption inAt={T1.capA[0]} outAt={T1.capA[1]} segs={[{t: '3 coisas', hl: true}, {t: ' da sua casa'}]} />
			<Caption inAt={T1.capB[0]} segs={[{t: 'com um '}, {t: 'motivo secreto', hl: true}]} />
		</AbsoluteFill>
	);
};
