import {C} from '../theme';

/** Coordenadas do furinho no viewBox (0 0 240 700): usadas pelo zoom da Cena 2 */
export const CAP_VIEW = {w: 240, h: 700, holeX: 120, holeY: 96, holeR: 17} as const;

export const PenCap: React.FC<{width: number; style?: React.CSSProperties}> = ({width, style}) => (
	<svg
		viewBox="0 0 240 700"
		width={width}
		height={(width * 700) / 240}
		style={{overflow: 'visible', ...style}}
	>
		<defs>
			<linearGradient id="capBody" x1="0" x2="1" y1="0" y2="0">
				<stop offset="0" stopColor="#4C6EA2" />
				<stop offset="0.45" stopColor={C.denim} />
				<stop offset="1" stopColor="#2A4470" />
			</linearGradient>
			<radialGradient id="capDome" cx="0.38" cy="0.35" r="0.75">
				<stop offset="0" stopColor="#6F8FC2" />
				<stop offset="0.55" stopColor={C.denim} />
				<stop offset="1" stopColor="#2A4470" />
			</radialGradient>
			<radialGradient id="capHole" cx="0.5" cy="0.42" r="0.62">
				<stop offset="0" stopColor="#000000" />
				<stop offset="0.65" stopColor="#0E0E0E" />
				<stop offset="1" stopColor={C.ink} />
			</radialGradient>
		</defs>
		{/* corpo */}
		<path
			d="M58 210 C58 120 80 52 120 40 C160 52 182 120 182 210 L188 650 C188 672 172 684 150 684 L90 684 C68 684 52 672 52 650 Z"
			fill="url(#capBody)"
		/>
		{/* domo da ponta */}
		<path d="M58 210 C58 120 80 52 120 40 C160 52 182 120 182 210 Z" fill="url(#capDome)" />
		<path d="M58 210 L182 210 L182 222 L58 222 Z" fill="#2A4470" opacity="0.55" />
		{/* brilho lateral */}
		<path d="M84 196 C84 140 96 92 114 66" stroke="#8FAAD3" strokeWidth="9" strokeLinecap="round" fill="none" opacity="0.75" />
		<rect x="74" y="238" width="13" height="380" rx="6.5" fill="#7392C2" opacity="0.6" />
		{/* anéis de pega */}
		<rect x="53" y="590" width="134" height="10" fill="#24395A" opacity="0.55" />
		<rect x="53" y="612" width="134" height="10" fill="#24395A" opacity="0.55" />
		<rect x="52" y="664" width="136" height="20" rx="10" fill={C.denimDeep} />
		{/* clipe */}
		<path
			d="M150 150 L196 150 C206 150 212 158 212 168 L212 500 C212 522 194 530 184 516 L180 508 L180 206 L150 206 Z"
			fill="#2A4470"
		/>
		<rect x="187" y="176" width="8" height="300" rx="4" fill="#6A8BC0" opacity="0.8" />
		{/* furinho */}
		<ellipse cx="120" cy="96" rx="17" ry="19" fill={C.denimDeep} />
		<ellipse cx="120" cy="97" rx="13" ry="15" fill="url(#capHole)" />
		<path d="M108 89 A13 15 0 0 1 129 85" stroke="#9DB6DC" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.9" />
	</svg>
);
