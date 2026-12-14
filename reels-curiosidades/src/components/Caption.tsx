import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, CLAMP, EASE, SPRING, TITLE_FONT} from '../theme';

export type Seg = {
	t: string;
	/** palavra-chave com marca-texto amarelo */
	hl?: boolean;
	/** atraso (frames) para este trecho entrar com o próprio pop */
	at?: number;
};

const EXIT = 6;

/**
 * Cartão de texto "adesivo": entra com pop (escala 0.8 -> 1 com spring),
 * marca-texto desliza na palavra-chave logo depois (movimento secundário)
 * e sai rápido com ease-in.
 */
export const Caption: React.FC<{
	inAt: number;
	outAt?: number;
	segs: Seg[];
	top?: number;
}> = ({inAt, outAt, segs, top = 300}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	if (frame < inAt) return null;
	if (outAt !== undefined && frame > outAt + EXIT) return null;

	const s = spring({frame: frame - inAt, fps, config: SPRING.pop});
	const exit =
		outAt === undefined
			? 0
			: interpolate(frame, [outAt, outAt + EXIT], [0, 1], {...CLAMP, easing: EASE.in});

	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: 80,
				right: 80,
				display: 'flex',
				justifyContent: 'center',
			}}
		>
			<div
				style={{
					scale: `${interpolate(s, [0, 1], [0.8, 1]) * (1 - 0.15 * exit)}`,
					rotate: `${interpolate(s, [0, 1], [-3, 0])}deg`,
					translate: `0px ${-24 * exit}px`,
					opacity: interpolate(frame - inAt, [0, 3], [0, 1], {...CLAMP, easing: EASE.out}) * (1 - exit),
					transformOrigin: '50% 0%',
					backgroundColor: C.paper,
					border: `6px solid ${C.ink}`,
					borderRadius: 40,
					boxShadow: `0 12px 0 ${C.ink}, 0 34px 60px rgba(26,26,26,0.18)`,
					padding: '30px 46px 38px',
					maxWidth: 920,
					fontFamily: TITLE_FONT,
					fontWeight: 800,
					fontSize: 80,
					lineHeight: 1.06,
					letterSpacing: '-0.02em',
					color: C.ink,
					textAlign: 'center',
					textWrap: 'balance',
				}}
			>
				{segs.map((seg, i) => (
					<Segment key={i} seg={seg} frame={frame - inAt} fps={fps} />
				))}
			</div>
		</div>
	);
};

const Segment: React.FC<{seg: Seg; frame: number; fps: number}> = ({seg, frame, fps}) => {
	const delay = seg.at ?? 0;
	const local = frame - delay;
	const hl = spring({frame: local - 7, fps, config: SPRING.soft, durationInFrames: 12});

	const style: React.CSSProperties = seg.hl
		? {
				backgroundImage: `linear-gradient(${C.butter}, ${C.butter})`,
				backgroundRepeat: 'no-repeat',
				backgroundPosition: '0 88%',
				backgroundSize: `${hl * 100}% 46%`,
				WebkitBoxDecorationBreak: 'clone',
				boxDecorationBreak: 'clone',
				padding: '0 6px',
				margin: '0 -6px',
			}
		: {};

	if (!delay) return <span style={style}>{seg.t}</span>;

	// trecho com entrada própria (ex.: "O bolso ficou.")
	const s = spring({frame: local, fps, config: SPRING.pop});
	return (
		<span
			style={{
				display: 'inline-block',
				scale: `${interpolate(s, [0, 1], [0.8, 1])}`,
				opacity: interpolate(local, [0, 3], [0, 1], CLAMP),
			}}
		>
			<span style={style}>{seg.t}</span>
		</span>
	);
};
