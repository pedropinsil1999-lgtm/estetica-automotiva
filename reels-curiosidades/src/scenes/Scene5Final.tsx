import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Caption} from '../components/Caption';
import {FLOOR, ItemState, Lineup, NumberBadge, ROW_X} from '../components/Lineup';
import {QuestionMark} from '../components/QuestionMark';
import {CLAMP, EASE, SPRING} from '../theme';
import {DUR, T5} from '../timeline';
import {Q_BIG, Q_SMALL} from './Scene1Hook';

/**
 * CENA 5 · FECHAMENTO (31s a 35s)
 * Termina exatamente no estado do frame 0 da Cena 1 (só o "?" gigante, câmera em 1.0)
 * para o Reels rodar em loop sem emenda.
 */
export const Scene5Final: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const last = DUR.final - 1;

	// "?" entra pequeno e, no fim, volta a ser o "?" gigante central
	const qIn = spring({frame: frame - T5.q, fps, config: SPRING.pop});
	const grow = interpolate(frame, T5.qGrow as unknown as number[], [0, 1], {...CLAMP, easing: EASE.back});
	const pulseAmp = interpolate(frame, [20, 30, 86, 100], [0, 1, 1, 0], {...CLAMP, easing: EASE.inOut});
	const pulse = ((1 - Math.cos(((frame - 20) / 24) * 2 * Math.PI)) / 2) * pulseAmp;
	const qScaleSmall = Q_SMALL.scale * interpolate(qIn, [0, 1], [0.8, 1]);

	const states: ItemState[] = [0, 1, 2].map((i) => {
		const p = spring({frame: frame - T5.objPop[i], fps, config: SPRING.bouncy});
		const out = interpolate(frame, [T5.exit[i], T5.exit[i] + 3, T5.exit[i] + 10], [0, -0.06, 1], {...CLAMP, easing: EASE.in});
		const bob = Math.sin(((frame + i * 9) / 46) * 2 * Math.PI) * 6 * (1 - Math.max(0, out));
		return {
			x: ROW_X[i],
			y: FLOOR - bob - 40 * (1 - p),
			rot: 0,
			scale: frame < T5.objPop[i] ? 0 : interpolate(p, [0, 1], [0.6, 1]) * (1 - out),
			opacity: interpolate(frame - T5.objPop[i], [0, 3], [0, 1], CLAMP) * (out >= 1 ? 0 : 1),
			shadow: p * (1 - Math.max(0, out)),
		};
	});

	return (
		<AbsoluteFill>
			<AbsoluteFill
				style={{
					// drift que desacelera e pousa exatamente em 1.0 no último frame
					scale: `${interpolate(frame, [0, last], [1.045, 1], {...CLAMP, easing: EASE.inOut})}`,
					transformOrigin: '540px 1000px',
				}}
			>
				{frame >= T5.q && (
					<QuestionMark
						x={interpolate(grow, [0, 1], [Q_SMALL.x, Q_BIG.x])}
						y={interpolate(grow, [0, 1], [Q_SMALL.y, Q_BIG.y])}
						scale={interpolate(grow, [0, 1], [qScaleSmall, Q_BIG.scale]) * (1 + 0.07 * pulse)}
						opacity={interpolate(frame - T5.q, [0, 3], [0, 1], CLAMP)}
					/>
				)}
				<Lineup states={states} />
				{[0, 1, 2].map((i) => {
					const b = spring({frame: frame - T5.badges[i], fps, config: SPRING.bouncy});
					const out = interpolate(frame, [T5.exit[i], T5.exit[i] + 8], [0, 1], {...CLAMP, easing: EASE.in});
					return (
						<NumberBadge
							key={i}
							n={i + 1}
							x={ROW_X[i]}
							y={FLOOR + 80}
							scale={frame < T5.badges[i] ? 0 : interpolate(b, [0, 1], [0.6, 1]) * (1 - out)}
						/>
					);
				})}
			</AbsoluteFill>

			<Caption inAt={T5.cap[0]} outAt={T5.cap[1]} segs={[{t: 'Qual dessas você '}, {t: 'não sabia', hl: true}, {t: '?'}]} />
		</AbsoluteFill>
	);
};
