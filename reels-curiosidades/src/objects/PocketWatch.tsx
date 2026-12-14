import {C} from '../theme';

/** Relógio de bolso. Centro da caixa em (0,0), raio 95. Ponto de giro (argola) em (0,-160). */
export const WATCH_PIVOT_Y = -160;

export const PocketWatch: React.FC = () => (
	<g>
		{/* argola + coroa */}
		<circle cx={0} cy={-140} r={20} fill="none" stroke={C.butterDeep} strokeWidth={11} />
		<circle cx={0} cy={-142} r={20} fill="none" stroke={C.butter} strokeWidth={8} />
		<rect x={-17} y={-124} width={34} height={30} rx={7} fill={C.butterDark} />
		<rect x={-17} y={-124} width={34} height={8} rx={4} fill={C.butterLight} />
		{/* caixa (2.5D) */}
		<circle cx={7} cy={10} r={95} fill={C.butterDeep} />
		<circle cx={0} cy={0} r={95} fill={C.butter} />
		<circle cx={0} cy={0} r={95} fill="none" stroke={C.butterDark} strokeWidth={10} />
		{/* mostrador */}
		<circle cx={0} cy={0} r={74} fill={C.paper} />
		<circle cx={0} cy={0} r={74} fill="none" stroke={C.ink} strokeWidth={4} />
		{Array.from({length: 12}, (_, i) => {
			const a = (i * Math.PI) / 6;
			const r1 = i % 3 === 0 ? 52 : 60;
			return (
				<line
					key={i}
					x1={Math.sin(a) * r1}
					y1={-Math.cos(a) * r1}
					x2={Math.sin(a) * 66}
					y2={-Math.cos(a) * 66}
					stroke={C.ink}
					strokeWidth={i % 3 === 0 ? 7 : 4}
					strokeLinecap="round"
				/>
			);
		})}
		{/* ponteiros 10:10 */}
		<line x1={0} y1={0} x2={-30} y2={-18} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
		<line x1={0} y1={0} x2={38} y2={-36} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
		<circle cx={0} cy={0} r={8} fill={C.butterDark} stroke={C.ink} strokeWidth={3} />
		{/* reflexo */}
		<path d="M-62 -40 A74 74 0 0 1 -30 -66" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.7} />
	</g>
);
