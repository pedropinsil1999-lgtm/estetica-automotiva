import {C} from '../theme';

export const JEANS_VIEW = {w: 260, h: 340} as const;

export const JeansIcon: React.FC<{width: number}> = ({width}) => (
	<svg viewBox="0 0 260 340" width={width} height={(width * 340) / 260} style={{overflow: 'visible'}}>
		{/* espessura (2.5D) */}
		<path
			d="M28 54 L236 54 L250 322 C250 330 244 336 236 336 L162 336 C154 336 148 330 147 322 L132 156 L128 156 L113 322 C112 330 106 336 98 336 L24 336 C16 336 10 330 10 322 Z"
			fill={C.denimDeep}
			transform="translate(7 8)"
		/>
		<path
			d="M28 54 L236 54 L250 322 C250 330 244 336 236 336 L162 336 C154 336 148 330 147 322 L132 156 L128 156 L113 322 C112 330 106 336 98 336 L24 336 C16 336 10 330 10 322 Z"
			fill={C.denim}
		/>
		{/* sombra da perna direita */}
		<path d="M132 156 L147 322 C148 330 154 336 162 336 L236 336 C244 336 250 330 250 322 L244 200 Z" fill={C.denimDark} opacity="0.55" />
		{/* cós */}
		<rect x="22" y="14" width="216" height="46" rx="10" fill={C.denimDark} />
		<line x1="30" y1="24" x2="230" y2="24" stroke="#E9DCC4" strokeWidth="3" strokeDasharray="8 6" opacity="0.8" />
		<line x1="30" y1="50" x2="230" y2="50" stroke="#E9DCC4" strokeWidth="3" strokeDasharray="8 6" opacity="0.8" />
		{/* passantes */}
		<rect x="64" y="8" width="16" height="62" rx="5" fill={C.denimDeep} />
		<rect x="180" y="8" width="16" height="62" rx="5" fill={C.denimDeep} />
		{/* botão */}
		<circle cx="130" cy="37" r="11" fill={C.butter} stroke={C.butterDeep} strokeWidth="4" />
		{/* braguilha */}
		<path d="M130 60 L130 140 C130 152 120 160 106 162" stroke={C.denimDeep} strokeWidth="4" fill="none" />
		{/* bolsos frontais */}
		<path d="M50 60 Q56 112 16 122" stroke={C.denimDeep} strokeWidth="4" fill="none" />
		<path d="M210 60 Q204 112 244 122" stroke={C.denimDeep} strokeWidth="4" fill="none" />
		{/* bolsinho */}
		<rect x="168" y="66" width="40" height="36" rx="5" fill={C.denimLight} />
		<line x1="170" y1="73" x2="206" y2="73" stroke="#E9DCC4" strokeWidth="2.5" strokeDasharray="5 4" />
		<circle cx="171" cy="69" r="3.5" fill={C.butter} />
		<circle cx="205" cy="69" r="3.5" fill={C.butter} />
		{/* barras */}
		<rect x="13" y="314" width="100" height="10" fill={C.denimDeep} opacity="0.6" />
		<rect x="148" y="314" width="100" height="10" fill={C.denimDeep} opacity="0.6" />
		{/* brilho */}
		<path d="M34 80 L22 300" stroke="#7392C2" strokeWidth="8" strokeLinecap="round" opacity="0.5" />
	</svg>
);
