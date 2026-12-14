import {C} from '../theme';

/**
 * Torrada vista de perfil (Cena 4). Centro em (0,0), 260 x 44, manteiga para cima (-y).
 * Use dentro de um <g transform="translate(x y) rotate(a) scale(sx sy)">.
 */
export const TOAST_SLAB = {w: 260, h: 44, butter: 14} as const;

export const ToastSlab: React.FC = () => (
	<g>
		{/* casca */}
		<rect x={-130} y={-22} width={260} height={44} rx={15} fill={C.crust} />
		<rect x={-130} y={6} width={260} height={16} rx={8} fill={C.crustDeep} opacity={0.6} />
		{/* miolo */}
		<rect x={-123} y={-14} width={246} height={26} rx={9} fill={C.crumb} />
		{[-80, -20, 46, 96].map((x, i) => (
			<ellipse key={i} cx={x} cy={-1} rx={6} ry={3} fill="#E2B66A" opacity={0.8} />
		))}
		{/* manteiga */}
		<rect x={-112} y={-35} width={224} height={16} rx={8} fill={C.butterDark} />
		<rect x={-112} y={-37} width={224} height={13} rx={6.5} fill={C.butter} />
		<rect x={-98} y={-34} width={70} height={4} rx={2} fill={C.butterLight} />
		<ellipse cx={-60} cy={-21} rx={10} ry={5} fill={C.butter} />
		<ellipse cx={52} cy={-21} rx={13} ry={6} fill={C.butter} />
	</g>
);

/** Contorno tracejado da torrada (fantasma das posições intermediárias) */
export const ToastGhost: React.FC = () => (
	<g fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="10 9" strokeLinecap="round">
		<rect x={-130} y={-22} width={260} height={44} rx={15} />
		<rect x={-112} y={-37} width={224} height={13} rx={6.5} />
	</g>
);
