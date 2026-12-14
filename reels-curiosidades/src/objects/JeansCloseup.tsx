import {C} from '../theme';

/**
 * Close da frente direita da calça (Cena 3). SVG em coordenadas de tela (1080 x 1920).
 * Camadas: tecido -> forro do bolso -> [relógio] -> bolsinho -> [corrente] -> contorno.
 */
export const POCKET = {x: 700, y: 790, w: 250, h: 230, cx: 825} as const;
export const BELT_LOOP = {x: 560, y: 740} as const;

const POCKET_PATH = `M${POCKET.x} ${POCKET.y} L${POCKET.x + POCKET.w} ${POCKET.y} L${POCKET.x + POCKET.w} ${POCKET.y + POCKET.h - 30} Q${POCKET.x + POCKET.w} ${POCKET.y + POCKET.h} ${POCKET.x + POCKET.w - 30} ${POCKET.y + POCKET.h} L${POCKET.x + 30} ${POCKET.y + POCKET.h} Q${POCKET.x} ${POCKET.y + POCKET.h} ${POCKET.x} ${POCKET.y + POCKET.h - 30} Z`;

export const OUTLINE_PATH = `M${POCKET.x - 14} ${POCKET.y - 30} L${POCKET.x + POCKET.w + 14} ${POCKET.y - 30} L${POCKET.x + POCKET.w + 14} ${POCKET.y + POCKET.h - 22} Q${POCKET.x + POCKET.w + 14} ${POCKET.y + POCKET.h + 16} ${POCKET.x + POCKET.w - 24} ${POCKET.y + POCKET.h + 16} L${POCKET.x + 24} ${POCKET.y + POCKET.h + 16} Q${POCKET.x - 14} ${POCKET.y + POCKET.h + 16} ${POCKET.x - 14} ${POCKET.y + POCKET.h - 22} Z`;

const STITCH = {stroke: '#E9DCC4', strokeWidth: 5, strokeDasharray: '16 12', fill: 'none', opacity: 0.85} as const;

export const JeansCloseup: React.FC<{
	watch?: React.ReactNode;
	chain?: React.ReactNode;
	outline?: React.ReactNode;
}> = ({watch, chain, outline}) => (
	<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
		<defs>
			<pattern id="twill" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
				<rect width="14" height="14" fill={C.denim} />
				<rect width="5" height="14" fill="#36557F" />
			</pattern>
			<pattern id="twillLight" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
				<rect width="14" height="14" fill="#4769A0" />
				<rect width="5" height="14" fill="#3F6196" />
			</pattern>
			<pattern id="twillDark" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
				<rect width="14" height="14" fill={C.denimDark} />
				<rect width="5" height="14" fill="#29436B" />
			</pattern>
			<linearGradient id="denimShade" x1="0" x2="0" y1="0" y2="1">
				<stop offset="0" stopColor="#000" stopOpacity="0" />
				<stop offset="1" stopColor="#000" stopOpacity="0.25" />
			</linearGradient>
		</defs>

		{/* sombra projetada do tecido sobre o fundo (2.5D) */}
		<path d="M44 620 Q44 584 84 584 L1036 584 Q1076 584 1076 620 L1100 2000 L20 2000 Z" fill="rgba(26,26,26,0.14)" transform="translate(0 22)" />
		{/* tecido principal */}
		<path d="M30 640 Q30 600 70 600 L1010 600 Q1050 600 1050 640 L1090 1960 L-10 1960 Z" fill="url(#twill)" />
		<path d="M30 640 Q30 600 70 600 L1010 600 Q1050 600 1050 640 L1090 1960 L-10 1960 Z" fill="url(#denimShade)" />

		{/* forro do bolso da frente (visto pela abertura) */}
		<path d="M430 712 C520 990 760 1190 1050 1240 L1050 712 Z" fill="url(#twillDark)" />
		{/* borda da abertura com volume */}
		<path d="M430 712 C520 990 760 1190 1050 1240" stroke={C.denimDeep} strokeWidth="14" fill="none" />
		<path d="M422 716 C512 994 752 1196 1050 1250" stroke="#5B7DB2" strokeWidth="8" fill="none" />
		<path d="M398 716 C488 1010 742 1222 1050 1278" {...STITCH} />

		{/* braguilha (costura em J) */}
		<path d="M200 712 L200 1250 Q200 1350 100 1372" {...STITCH} />
		<path d="M170 712 L170 1260" stroke={C.denimDeep} strokeWidth="6" opacity="0.7" />

		{watch}

		{/* bolsinho */}
		<path d={POCKET_PATH} fill="rgba(15,25,45,0.45)" transform="translate(9 14)" />
		<path d={POCKET_PATH} fill="url(#twillLight)" />
		<rect x={POCKET.x} y={POCKET.y} width={POCKET.w} height={30} fill="#36557F" />
		<line x1={POCKET.x + 8} y1={POCKET.y + 44} x2={POCKET.x + POCKET.w - 8} y2={POCKET.y + 44} {...STITCH} />
		<path
			d={`M${POCKET.x + 14} ${POCKET.y + 30} L${POCKET.x + 14} ${POCKET.y + POCKET.h - 30} Q${POCKET.x + 14} ${POCKET.y + POCKET.h - 14} ${POCKET.x + 30} ${POCKET.y + POCKET.h - 14} L${POCKET.x + POCKET.w - 30} ${POCKET.y + POCKET.h - 14} Q${POCKET.x + POCKET.w - 14} ${POCKET.y + POCKET.h - 14} ${POCKET.x + POCKET.w - 14} ${POCKET.y + POCKET.h - 30} L${POCKET.x + POCKET.w - 14} ${POCKET.y + 30}`}
			{...STITCH}
		/>
		{/* rebites */}
		{[POCKET.x + 14, POCKET.x + POCKET.w - 14].map((x) => (
			<g key={x}>
				<circle cx={x + 2} cy={POCKET.y + 18} r={15} fill={C.butterDeep} />
				<circle cx={x} cy={POCKET.y + 15} r={15} fill={C.butter} stroke={C.butterDark} strokeWidth={4} />
				<circle cx={x - 4} cy={POCKET.y + 11} r={4} fill={C.butterLight} />
			</g>
		))}

		{/* cós */}
		<rect x="30" y="620" width="1020" height="96" fill="rgba(15,25,45,0.35)" transform="translate(0 12)" />
		<path d="M30 640 Q30 600 70 600 L1010 600 Q1050 600 1050 640 L1050 712 L30 712 Z" fill="url(#twillDark)" />
		<line x1="40" y1="624" x2="1040" y2="624" {...STITCH} />
		<line x1="40" y1="694" x2="1040" y2="694" {...STITCH} />
		{/* botão */}
		<circle cx="118" cy="664" r="40" fill={C.butterDeep} transform="translate(4 8)" />
		<circle cx="118" cy="660" r="40" fill={C.butter} stroke={C.butterDark} strokeWidth="8" />
		<circle cx="118" cy="660" r="16" fill="none" stroke={C.butterDeep} strokeWidth="5" />
		{/* passante */}
		<rect x={BELT_LOOP.x - 30} y="588" width="60" height="164" rx="16" fill="rgba(15,25,45,0.4)" transform="translate(6 10)" />
		<rect x={BELT_LOOP.x - 30} y="588" width="60" height="164" rx="16" fill="url(#twill)" />
		<line x1={BELT_LOOP.x - 20} y1="604" x2={BELT_LOOP.x + 20} y2="604" {...STITCH} strokeDasharray="10 8" />
		<line x1={BELT_LOOP.x - 20} y1="736" x2={BELT_LOOP.x + 20} y2="736" {...STITCH} strokeDasharray="10 8" />

		{chain}
		{outline}
	</svg>
);
