import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Caption} from '../components/Caption';
import {BELT_LOOP, JeansCloseup, OUTLINE_PATH, POCKET} from '../objects/JeansCloseup';
import {PocketWatch, WATCH_PIVOT_Y} from '../objects/PocketWatch';
import {C, CLAMP, EASE, SPRING} from '../theme';
import {DUR, T3} from '../timeline';

const REST = {x: POCKET.cx, y: 800}; // centro do relógio encaixado no bolsinho

/** CENA 3 · BOLSINHO DO JEANS (12s a 21s) */
export const Scene3Jeans: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	// contorno amarelo desenhado no bolsinho + brilho pulsante
	const draw = spring({frame: frame - T3.outline, fps, config: SPRING.soft, durationInFrames: 26});
	const secondPart = T3.cap3[0] + T3.cap3SecondPart;
	const glowPulse = (start: number) =>
		frame < start ? 0 : (1 - Math.cos(((frame - start) / 26) * 2 * Math.PI)) / 2;
	const glow = Math.max(
		frame > T3.outline + 26 && frame < T3.watchDrop ? glowPulse(T3.outline + 26) : 0,
		glowPulse(secondPart),
	);
	const finalPop = spring({frame: frame - secondPart, fps, config: SPRING.bouncy});

	// relógio desce balançando e encaixa
	const drop = spring({frame: frame - T3.watchDrop, fps, config: {damping: 13, stiffness: 70}});
	const swing = spring({frame: frame - T3.watchDrop, fps, config: {damping: 6, stiffness: 55}});
	// "sumiu": sobe um pouco (antecipação) e some num puff
	const lift = interpolate(frame, [T3.vanish, T3.vanish + 9], [0, 1], {...CLAMP, easing: EASE.out});
	const gone = interpolate(frame, [T3.vanish + 8, T3.vanish + 16], [0, 1], {...CLAMP, easing: EASE.in});

	const wy = interpolate(drop, [0, 1], [-260, REST.y]) - 110 * lift;
	const wx = REST.x;
	const rot = 34 * (1 - swing);
	const wScale = 1 - gone;
	// a argola é o ponto de giro do relógio: fica fixa durante o balanço
	const bow = {x: wx, y: wy + WATCH_PIVOT_Y};
	const chainMid = {x: (BELT_LOOP.x + bow.x) / 2, y: Math.max(BELT_LOOP.y, bow.y) + 150};
	const chainD = `M ${BELT_LOOP.x} ${BELT_LOOP.y - 6} Q ${chainMid.x} ${chainMid.y} ${bow.x} ${bow.y}`;

	const puff = interpolate(frame, [T3.vanish + 12, T3.vanish + 30], [0, 1], {...CLAMP, easing: EASE.out});

	const camScale = interpolate(frame, [0, DUR.jeans], [1.3, 1.42], {...CLAMP, easing: EASE.inOut});

	return (
		<AbsoluteFill>
			<AbsoluteFill style={{scale: `${camScale}`, transformOrigin: `${POCKET.cx}px 640px`}}>
				<JeansCloseup
					watch={
						frame >= T3.watchDrop && wScale > 0 ? (
							<g transform={`translate(${wx} ${wy + WATCH_PIVOT_Y}) rotate(${rot}) scale(${wScale}) translate(0 ${-WATCH_PIVOT_Y})`}>
								<PocketWatch />
							</g>
						) : null
					}
					chain={
						frame >= T3.watchDrop && wScale > 0 ? (
							<g opacity={1 - gone}>
								<path d={chainD} fill="none" stroke={C.butterDeep} strokeWidth={13} strokeDasharray="20 9" strokeLinecap="round" />
								<path d={chainD} fill="none" stroke={C.butter} strokeWidth={8} strokeDasharray="20 9" strokeLinecap="round" />
								<circle cx={BELT_LOOP.x} cy={BELT_LOOP.y - 6} r={14} fill={C.butter} stroke={C.butterDeep} strokeWidth={5} />
							</g>
						) : null
					}
					outline={
						<g>
							<path d={OUTLINE_PATH} fill="none" stroke={C.butter} strokeWidth={36} strokeLinejoin="round" opacity={0.35 * glow} />
							<path
								d={OUTLINE_PATH}
								pathLength={1}
								fill="none"
								stroke={C.butter}
								strokeWidth={14 + 4 * finalPop * (frame >= secondPart ? 1 : 0)}
								strokeLinejoin="round"
								strokeLinecap="round"
								strokeDasharray="1 1"
								strokeDashoffset={1 - draw}
								opacity={frame >= T3.outline ? 1 : 0}
							/>
							{/* puff do relógio sumindo */}
							{puff > 0 && puff < 1 &&
								[0, 1, 2, 3, 4, 5, 6].map((k) => {
									const a = (k / 7) * Math.PI * 2 - Math.PI / 2;
									const d = 40 + 120 * puff;
									return (
										<circle
											key={k}
											cx={wx + Math.cos(a) * d}
											cy={REST.y - 150 + Math.sin(a) * d * 0.8}
											r={26 * (1 - puff) + 4}
											fill={C.paper}
											stroke={C.ink}
											strokeWidth={4}
											opacity={1 - puff}
										/>
									);
								})}
						</g>
					}
				/>
			</AbsoluteFill>

			<Caption inAt={T3.cap1[0]} outAt={T3.cap1[1]} segs={[{t: 'E esse '}, {t: 'bolsinho pequeno', hl: true}, {t: ' do jeans?'}]} />
			<Caption inAt={T3.cap2[0]} outAt={T3.cap2[1]} segs={[{t: 'Foi criado pra guardar '}, {t: 'relógio de bolso', hl: true}]} />
			<Caption
				inAt={T3.cap3[0]}
				segs={[
					{t: 'O relógio sumiu. '},
					{t: 'O bolso ficou.', hl: true, at: T3.cap3SecondPart},
				]}
			/>
		</AbsoluteFill>
	);
};
