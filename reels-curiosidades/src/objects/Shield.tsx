import {C} from '../theme';

export const Shield: React.FC<{size: number}> = ({size}) => (
	<svg viewBox="0 0 200 230" width={size} height={(size * 230) / 200} style={{overflow: 'visible'}}>
		<path d="M100 12 L182 44 L182 112 C182 166 146 204 100 222 C54 204 18 166 18 112 L18 44 Z" fill={C.ink} transform="translate(0 12)" />
		<path
			d="M100 12 L182 44 L182 112 C182 166 146 204 100 222 C54 204 18 166 18 112 L18 44 Z"
			fill={C.butter}
			stroke={C.ink}
			strokeWidth={8}
			strokeLinejoin="round"
		/>
		<path d="M62 116 L90 144 L142 86" stroke={C.ink} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" fill="none" />
		<path d="M40 60 L100 36" stroke={C.butterLight} strokeWidth={8} strokeLinecap="round" />
	</svg>
);
