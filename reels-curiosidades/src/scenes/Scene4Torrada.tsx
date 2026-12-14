import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Caption} from '../components/Caption';
import {ToastGhost, ToastSlab} from '../objects/ToastSlab';
import {BODY_FONT, C, CLAMP, EASE, SPRING, TITLE_FONT} from '../theme';
import {DUR, T4} from '../timeline';

// ---- geometria (px de tela) ----
const TABLE_TOP = 850;
const FLOOR = 1470;
const EDGE = 545; // quina da mesa (ponto de giro)
const REST_X = 500;
const NUDGE_X = 570;
const TOAST_CY = TABLE_TOP - 22;
const LAND = {x: 720, y: FLOOR - 37}; // manteiga encostada no chão
const RULER = {x: 118, w: 54};
const GAUGE = {x: 862, y: 700, r: 118};

const spin = Easing.bezier(0.5, 0, 0.75, 1);

/** Pose da torrada (centro + ângulo) num frame local qualquer (aceita frações) */
const pose = (f: number) => {
	const x0 = interpolate(f, T4.nudge as unknown as number[], [REST_X, NUDGE_X], {...CLAMP, easing: EASE.inOut});
	const u = interpolate(f, [T4.tip[0], T4.fall[1]], [0, 1], CLAMP);
	const theta = 180 * spin(u);
	const rad = (theta * Math.PI) / 180;
	const rot = (px: number, py: number) => ({
		x: EDGE + px * Math.cos(rad) - py * Math.sin(rad),
		y: TABLE_TOP + px * Math.sin(rad) + py * Math.cos(rad),
	});
	if (f <= T4.tip[0]) return {x: x0, y: TOAST_CY, theta: 0};
	const rel = {x: NUDGE_X - EDGE, y: TOAST_CY - TABLE_TOP};
	if (f <= T4.tip[1]) {
		const c = rot(rel.x, rel.y);
		return {...c, theta};
	}
	// queda livre: x constante no tempo, y acelera (gravidade), em câmera lenta
	const r1 = (180 * spin((T4.tip[1] - T4.tip[0]) / (T4.fall[1] - T4.tip[0])) * Math.PI) / 180;
	const c1 = {
		x: EDGE + rel.x * Math.cos(r1) - rel.y * Math.sin(r1),
		y: TABLE_TOP + rel.x * Math.sin(r1) + rel.y * Math.cos(r1),
	};
	const q = interpolate(f, T4.fall as unknown as number[], [0, 1], CLAMP);
	return {
		x: c1.x + (LAND.x - c1.x) * q,
		y: c1.y + (LAND.y - c1.y) * Easing.quad(q),
		theta,
	};
};

// frames em que a torrada passa por 45°, 90° e 135° (para os "fantasmas")
const frameAtAngle = (target: number) => {
	let lo: number = T4.tip[0];
	let hi: number = T4.fall[1];
	for (let i = 0; i < 30; i++) {
		const mid = (lo + hi) / 2;
		if (pose(mid).theta < target) lo = mid;
		else hi = mid;
	}
	return hi;
};
const GHOSTS = [45, 90, 135].map((a) => ({f: frameAtAngle(a), ...pose(frameAtAngle(a))}));
const ARC = Array.from({length: 48}, (_, i) => pose(T4.tip[0] + ((T4.fall[1] - T4.tip[0]) * i) / 47));

/** CENA 4 · TORRADA (21s a 31s) */
export const Scene4Torrada: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const p = pose(frame);
	const landed = frame >= T4.splat;
	const impact = spring({frame: frame - T4.splat, fps, config: {damping: 9, stiffness: 320}});
	const sy = landed ? 1 - 0.2 * (1 - impact) : 1;
	const sx = landed ? 1 + 0.08 * (1 - impact) : 1;

	// tremor de câmera no impacto (decai rápido)
	const t = frame - T4.splat;
	const shake = t >= 0 && t < 14 ? Math.sin(t * 2.3) * 9 * Math.pow(1 - t / 14, 2) : 0;
	const cam = interpolate(frame, [0, DUR.torrada], [1, 1.06], {...CLAMP, easing: EASE.inOut});

	const ruler = spring({frame: frame - T4.ruler, fps, config: SPRING.glide});
	const rulerPulse = spring({frame: frame - T4.cap3a[0], fps, config: SPRING.bouncy});
	const rulerBump = frame >= T4.cap3a[0] ? 0.12 * Math.sin(Math.min(1, rulerPulse) * Math.PI) : 0;
	const rulerGlow = interpolate(frame, [T4.cap3a[0], T4.cap3a[0] + 6, T4.cap3a[1] - 6, T4.cap3a[1]], [0, 1, 1, 0], CLAMP);

	const gauge = spring({frame: frame - T4.gauge, fps, config: SPRING.pop});
	const gaugePulse = spring({frame: frame - T4.cap3b[0], fps, config: SPRING.bouncy});
	const gaugeBump = frame >= T4.cap3b[0] ? 0.14 * Math.sin(Math.min(1, gaugePulse) * Math.PI) : 0;
	const thetaShown = Math.round(p.theta);
	const th = (p.theta * Math.PI) / 180;

	const arcReveal = spring({frame: frame - T4.arc, fps, config: SPRING.soft, durationInFrames: 16});
	const arcCount = Math.max(2, Math.ceil(arcReveal * ARC.length));
	const arcD = ARC.slice(0, arcCount)
		.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
		.join(' ');

	const k = interpolate(p.y, [TOAST_CY, LAND.y], [0, 1], CLAMP);
	const smear = spring({frame: frame - T4.splat, fps, config: SPRING.soft, durationInFrames: 10});

	return (
		<AbsoluteFill>
			<AbsoluteFill style={{scale: `${cam}`, transformOrigin: '560px 1150px', translate: `${shake}px ${shake * 0.4}px`}}>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					{/* chão */}
					<rect x={-200} y={FLOOR} width={1480} height={700} fill={C.creamDeep} />
					<line x1={-200} y1={FLOOR} x2={1280} y2={FLOOR} stroke={C.ink} strokeWidth={5} opacity={0.18} />
					{/* sombra da mesa */}
					<ellipse cx={260} cy={FLOOR + 6} rx={330} ry={18} fill="rgba(26,26,26,0.12)" />

					{/* mesa (2.5D: tampo, frente, saia e pernas) */}
					<rect x={480} y={930} width={44} height={FLOOR - 930} rx={8} fill={C.denimDark} />
					<rect x={10} y={930} width={44} height={FLOOR - 930} rx={8} fill={C.denimDark} />
					<rect x={-80} y={926} width={604} height={40} fill={C.denimDeep} />
					<path d={`M -80 ${TABLE_TOP - 26} L 530 ${TABLE_TOP - 26} L 560 ${TABLE_TOP} L -80 ${TABLE_TOP} Z`} fill={C.denimLight} />
					<rect x={-80} y={TABLE_TOP} width={640} height={80} rx={6} fill={C.denim} />
					<rect x={-80} y={TABLE_TOP + 4} width={636} height={8} fill="#7392C2" opacity={0.55} />

					{/* régua lateral */}
					<g transform={`translate(${RULER.x + RULER.w / 2} ${FLOOR}) scale(${1 + rulerBump} ${ruler * (1 + rulerBump * 0.2)}) translate(${-(RULER.x + RULER.w / 2)} ${-FLOOR})`}>
						<rect x={RULER.x - 18} y={TABLE_TOP - 18} width={RULER.w + 36} height={FLOOR - TABLE_TOP + 36} rx={24} fill={C.butter} opacity={0.4 * rulerGlow} />
						<rect x={RULER.x + 4} y={TABLE_TOP + 8} width={RULER.w} height={FLOOR - TABLE_TOP} rx={10} fill={C.ink} />
						<rect x={RULER.x} y={TABLE_TOP} width={RULER.w} height={FLOOR - TABLE_TOP} rx={10} fill={C.butter} stroke={C.ink} strokeWidth={5} />
						{Array.from({length: 16}, (_, i) => {
							const y = TABLE_TOP + ((FLOOR - TABLE_TOP) * i) / 15;
							const major = i % 5 === 0;
							return <line key={i} x1={RULER.x} x2={RULER.x + (major ? 34 : 18)} y1={y} y2={y} stroke={C.ink} strokeWidth={major ? 6 : 4} />;
						})}
					</g>
					<text
						x={0}
						y={0}
						transform={`translate(${RULER.x + RULER.w + 74} ${(TABLE_TOP + FLOOR) / 2}) rotate(-90) scale(${interpolate(ruler, [0, 1], [0.8, 1]) * (1 + rulerBump)})`}
						textAnchor="middle"
						dominantBaseline="middle"
						fontFamily={BODY_FONT}
						fontWeight={500}
						fontSize={64}
						fill={C.ink}
						opacity={interpolate(frame - T4.ruler - 6, [0, 4], [0, 1], CLAMP)}
					>
						75 cm
					</text>

					{/* arco tracejado da trajetória */}
					{frame >= T4.arc && (
						<path d={arcD} fill="none" stroke={C.ink} strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" opacity={0.55} />
					)}
					{/* fantasmas a 45°, 90°, 135° */}
					{GHOSTS.map((g, i) => {
						const a = spring({frame: frame - g.f, fps, config: SPRING.soft, durationInFrames: 8});
						if (frame < g.f) return null;
						return (
							<g key={i} transform={`translate(${g.x} ${g.y}) rotate(${g.theta})`} opacity={0.4 * a}>
								<ToastGhost />
							</g>
						);
					})}

					{/* sombra da torrada no chão (cresce conforme ela se aproxima) */}
					<ellipse cx={p.x} cy={FLOOR + 4} rx={70 + 90 * k} ry={8 + 8 * k} fill="rgba(26,26,26,0.16)" opacity={0.25 + 0.75 * k} />
					{/* splat: manteiga espalhada + gotinhas */}
					{landed && (
						<>
							<ellipse cx={LAND.x} cy={FLOOR - 2} rx={168 * smear} ry={11 * smear} fill={C.butter} stroke={C.butterDark} strokeWidth={3} />
							{[
								[-120, -9, -11],
								[-90, -5, -14],
								[-140, -12, -8],
								[120, 9, -11],
								[95, 6, -14],
								[145, 12, -8],
							].map(([dx, vx, vy], i) => {
								const tt = frame - T4.splat;
								if (tt > 22) return null;
								return (
									<circle
										key={i}
										cx={LAND.x + dx + vx * tt}
										cy={FLOOR - 8 + vy * tt + 0.9 * tt * tt}
										r={Math.max(0, 10 * (1 - tt / 22))}
										fill={C.butter}
										stroke={C.butterDark}
										strokeWidth={2}
									/>
								);
							})}
						</>
					)}

					{/* a torrada */}
					<g transform={`translate(${p.x} ${p.y + (landed ? 37 * (1 - sy) : 0)}) rotate(${p.theta}) scale(${sx} ${sy})`}>
						<ToastSlab />
					</g>

					{/* indicador de ângulo (transferidor) */}
					{frame >= T4.gauge && (
						<g transform={`translate(${GAUGE.x} ${GAUGE.y}) scale(${interpolate(gauge, [0, 1], [0.8, 1]) * (1 + gaugeBump)}) translate(${-GAUGE.x} ${-GAUGE.y})`} opacity={interpolate(frame - T4.gauge, [0, 3], [0, 1], CLAMP)}>
							<path d={`M ${GAUGE.x - GAUGE.r} ${GAUGE.y + 8} A ${GAUGE.r} ${GAUGE.r} 0 0 1 ${GAUGE.x + GAUGE.r} ${GAUGE.y + 8} Z`} fill={C.ink} />
							<path
								d={`M ${GAUGE.x - GAUGE.r} ${GAUGE.y} A ${GAUGE.r} ${GAUGE.r} 0 0 1 ${GAUGE.x + GAUGE.r} ${GAUGE.y} Z`}
								fill={C.paper}
								stroke={C.ink}
								strokeWidth={6}
								strokeLinejoin="round"
							/>
							{p.theta > 0.5 && (
								<path
									d={`M ${GAUGE.x} ${GAUGE.y} L ${GAUGE.x - (GAUGE.r - 8)} ${GAUGE.y} A ${GAUGE.r - 8} ${GAUGE.r - 8} 0 0 1 ${GAUGE.x - (GAUGE.r - 8) * Math.cos(th)} ${GAUGE.y - (GAUGE.r - 8) * Math.sin(th)} Z`}
									fill={C.butter}
								/>
							)}
							{Array.from({length: 13}, (_, i) => {
								const a = (i * 15 * Math.PI) / 180;
								const r2 = i % 6 === 0 ? GAUGE.r - 30 : GAUGE.r - 18;
								return (
									<line
										key={i}
										x1={GAUGE.x - (GAUGE.r - 3) * Math.cos(a)}
										y1={GAUGE.y - (GAUGE.r - 3) * Math.sin(a)}
										x2={GAUGE.x - r2 * Math.cos(a)}
										y2={GAUGE.y - r2 * Math.sin(a)}
										stroke={C.ink}
										strokeWidth={i % 6 === 0 ? 6 : 4}
									/>
								);
							})}
							<line x1={GAUGE.x} y1={GAUGE.y} x2={GAUGE.x - (GAUGE.r - 22) * Math.cos(th)} y2={GAUGE.y - (GAUGE.r - 22) * Math.sin(th)} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
							<circle cx={GAUGE.x} cy={GAUGE.y} r={12} fill={C.ink} />
							<text x={GAUGE.x} y={GAUGE.y + 84} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={800} fontSize={84} fill={C.ink}>
								{thetaShown}°
							</text>
						</g>
					)}
				</svg>
			</AbsoluteFill>

			<Caption inAt={T4.cap1a[0]} outAt={T4.cap1a[1]} segs={[{t: 'E a '}, {t: 'torrada', hl: true}, {t: ' que sempre cai'}]} />
			<Caption inAt={T4.cap1b[0]} outAt={T4.cap1b[1]} segs={[{t: 'com a '}, {t: 'manteiga pra baixo', hl: true}, {t: '?'}]} />
			<Caption inAt={T4.cap2[0]} outAt={T4.cap2[1]} segs={[{t: 'Não é azar, é '}, {t: 'física', hl: true}]} />
			<Caption inAt={T4.cap3a[0]} outAt={T4.cap3a[1]} segs={[{t: 'Da '}, {t: 'altura da mesa', hl: true}, {t: ','}]} />
			<Caption inAt={T4.cap3b[0]} segs={[{t: 'ela só gira '}, {t: 'meia volta', hl: true}]} />
		</AbsoluteFill>
	);
};
