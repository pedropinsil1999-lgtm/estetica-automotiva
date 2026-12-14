import {C} from '../theme';

const SLICE =
	'M44 250 L44 118 C14 108 2 78 12 52 C24 18 64 4 100 14 C114 18 124 24 130 30 C136 24 146 18 160 14 C196 4 236 18 248 52 C258 78 246 108 216 118 L216 250 Q216 262 204 262 L56 262 Q44 262 44 250 Z';
const CRUMB =
	'M60 240 L60 106 C34 98 24 76 32 58 C42 32 72 22 100 30 C112 34 122 40 130 48 C138 40 148 34 160 30 C188 22 218 32 228 58 C236 76 226 98 200 106 L200 240 Q200 246 194 246 L66 246 Q60 246 60 240 Z';

export const ToastIcon: React.FC<{width: number}> = ({width}) => (
	<svg viewBox="0 0 260 272" width={width} height={(width * 272) / 260} style={{overflow: 'visible'}}>
		<defs>
			<radialGradient id="toastCrumb" cx="0.5" cy="0.5" r="0.62">
				<stop offset="0" stopColor="#F9E4B2" />
				<stop offset="0.7" stopColor={C.crumb} />
				<stop offset="1" stopColor="#E7BD72" />
			</radialGradient>
		</defs>
		<path d={SLICE} fill={C.crustDeep} transform="translate(7 9)" />
		<path d={SLICE} fill={C.crust} />
		<path d={CRUMB} fill="url(#toastCrumb)" />
		{/* poros */}
		{[
			[86, 76],
			[174, 70],
			[80, 214],
			[182, 206],
			[130, 92],
			[104, 226],
		].map(([x, y], i) => (
			<ellipse key={i} cx={x} cy={y} rx="5" ry="3.5" fill="#E2B66A" opacity="0.8" />
		))}
		{/* manteiga */}
		<g transform="rotate(-6 130 160)">
			<rect x="86" y="132" width="88" height="66" rx="12" fill={C.butterDeep} />
			<rect x="86" y="122" width="88" height="66" rx="12" fill={C.butter} />
			<path d="M100 186 Q102 204 110 202 Q116 200 114 186 Z" fill={C.butter} />
			<rect x="96" y="130" width="34" height="10" rx="5" fill={C.butterLight} />
		</g>
	</svg>
);
