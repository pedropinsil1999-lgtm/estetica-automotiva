import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Caption} from '../components/Caption';
import {CAP_VIEW, PenCap} from '../objects/PenCap';
import {Shield} from '../objects/Shield';
import {C, CLAMP, EASE, SPRING} from '../theme';
import {DUR, T2} from '../timeline';

const CAP_W = 270;
const K = CAP_W / CAP_VIEW.w;
const CAP_LEFT = 540 - CAP_W / 2;
const CAP_TOP = 640;
// furinho em coordenadas de tela (antes do zoom)
const P = {x: CAP_LEFT + CAP_VIEW.holeX * K, y: CAP_TOP + CAP_VIEW.holeY * K};
// onde o furinho fica quando está em close
const TARGET = {x: 540, y: 1010};
const ZOOM_MAX = 15;
const ZOOM_PULLBACK = 2.6;

/** CENA 2 · TAMPA DA CANETA (3s a 12s) */
export const Scene2Caneta: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	// --- câmera: drift leve -> zoom forte no furinho -> push-in lento -> recuo ---
	const preDrift = interpolate(frame, [0, T2.zoomIn[0] + 10], [1, 1.04], {...CLAMP, easing: EASE.inOut});
	const zin = spring({frame: frame - T2.zoomIn[0], fps, config: SPRING.soft, durationInFrames: T2.zoomIn[1] - T2.zoomIn[0]});
	const hold = interpolate(frame, [T2.zoomIn[1], T2.pullBack[0]], [1, 1.08], {...CLAMP, easing: EASE.inOut});
	const pull = spring({frame: frame - T2.pullBack[0], fps, config: SPRING.soft, durationInFrames: T2.pullBack[1] - T2.pullBack[0]});
	const post = interpolate(frame, [T2.pullBack[1], DUR.caneta], [1, 1.06], {...CLAMP, easing: EASE.inOut});

	const sZoomed = preDrift * Math.pow(ZOOM_MAX, zin) * hold;
	const sMax = 1.04 * ZOOM_MAX * 1.08;
	const s = sZoomed * Math.pow(ZOOM_PULLBACK / sMax, pull) * post;
	const H = {x: interpolate(zin, [0, 1], [P.x, TARGET.x]), y: interpolate(zin, [0, 1], [P.y, TARGET.y])};
	const tx = H.x - s * P.x;
	const ty = H.y - s * P.y;
	const holeR = CAP_VIEW.holeR * K * s; // raio do furo na tela

	// --- anel amarelo ---
	const ringIn = spring({frame: frame - T2.ring, fps, config: SPRING.pop});
	const ringR = holeR * 1.22;

	// --- linhas de fluxo de ar ---
	const airOn = interpolate(frame, [T2.air[0], T2.air[0] + 8, T2.air[1] - 10, T2.air[1]], [0, 1, 1, 0], {...CLAMP, easing: EASE.inOut});

	const shield = spring({frame: frame - T2.shield, fps, config: SPRING.bouncy});

	return (
		<AbsoluteFill>
			<AbsoluteFill style={{transformOrigin: '0px 0px', translate: `${tx}px ${ty}px`, scale: `${s}`}}>
				<div
					style={{
						position: 'absolute',
						left: CAP_LEFT + 40,
						top: CAP_TOP + CAP_W * (700 / 240) - 30,
						width: CAP_W - 80,
						height: 70,
						borderRadius: '50%',
						background: 'radial-gradient(closest-side, rgba(26,26,26,0.25), rgba(26,26,26,0))',
					}}
				/>
				<PenCap width={CAP_W} style={{position: 'absolute', left: CAP_LEFT, top: CAP_TOP}} />
			</AbsoluteFill>

			{/* overlays em espaço de tela, presos ao furinho */}
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				{frame >= T2.ring &&
					[0, 1, 2, 3].map((k) => {
						const start = T2.ring + 8 + k * 24;
						const u = interpolate(frame, [start, start + 30], [0, 1], {...CLAMP, easing: EASE.out});
						if (frame < start || u >= 1) return null;
						return (
							<circle
								key={k}
								cx={H.x}
								cy={H.y}
								r={ringR * (1 + 0.55 * u)}
								fill="none"
								stroke={C.butter}
								strokeWidth={Math.max(6, holeR * 0.05)}
								opacity={(1 - u) * 0.9}
							/>
						);
					})}
				{frame >= T2.ring && (
					<circle
						cx={H.x}
						cy={H.y}
						r={ringR * interpolate(ringIn, [0, 1], [0.8, 1])}
						fill="none"
						stroke={C.butter}
						strokeWidth={Math.max(8, holeR * 0.07)}
						opacity={interpolate(frame - T2.ring, [0, 3], [0, 1], CLAMP)}
					/>
				)}

				{airOn > 0 &&
					[-3, -2, -1, 0, 1, 2, 3].map((o, i) => {
						const spread = Math.min(holeR * 0.42, 140);
						const y0 = H.y + o * 150;
						const ym = H.y + o * spread * 0.4;
						const d = `M -160 ${y0} C 260 ${y0}, 330 ${ym}, ${H.x} ${ym} S ${820} ${y0}, 1240 ${y0}`;
						const cycle = 40;
						const local = (frame - T2.air[0] + i * 9) % cycle;
						const u = EASE.inOut(local / cycle);
						return (
							<g key={o} opacity={airOn}>
								<path d={d} pathLength={1000} fill="none" stroke={C.cream} strokeWidth={5} strokeDasharray="8 16" strokeLinecap="round" opacity={0.6} />
								<path
									d={d}
									pathLength={1000}
									fill="none"
									stroke={C.cream}
									strokeWidth={20}
									strokeLinecap="round"
									strokeDasharray="230 1200"
									strokeDashoffset={interpolate(u, [0, 1], [230, -1000])}
								/>
							</g>
						);
					})}
			</svg>

			{frame >= T2.shield && (
				<div
					style={{
						position: 'absolute',
						left: 760,
						top: 1220,
						scale: `${interpolate(shield, [0, 1], [0.6, 1])}`,
						rotate: `${interpolate(shield, [0, 1], [-18, 6])}deg`,
						opacity: interpolate(frame - T2.shield, [0, 3], [0, 1], CLAMP),
					}}
				>
					<Shield size={210} />
				</div>
			)}

			<Caption inAt={T2.cap1[0]} outAt={T2.cap1[1]} segs={[{t: 'Sabe esse '}, {t: 'furinho', hl: true}, {t: ' na tampa da caneta?'}]} />
			<Caption inAt={T2.cap2a[0]} outAt={T2.cap2a[1]} segs={[{t: 'Ele deixa o '}, {t: 'ar passar', hl: true}]} />
			<Caption inAt={T2.cap2b[0]} outAt={T2.cap2b[1]} segs={[{t: 'se alguém '}, {t: 'engolir', hl: true}, {t: ' a tampa'}]} />
			<Caption inAt={T2.cap3[0]} segs={[{t: 'É um item de '}, {t: 'segurança', hl: true}]} />
		</AbsoluteFill>
	);
};
