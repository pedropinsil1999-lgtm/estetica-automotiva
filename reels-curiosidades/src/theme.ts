import {loadFont as loadBricolage} from '@remotion/google-fonts/BricolageGrotesque';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {Easing} from 'remotion';

// Tipografia: títulos em Bricolage Grotesque 800, apoio em Inter 500
export const TITLE_FONT = loadBricolage('normal', {
	weights: ['800'],
	subsets: ['latin', 'latin-ext'],
}).fontFamily;

export const BODY_FONT = loadInter('normal', {
	weights: ['500'],
	subsets: ['latin', 'latin-ext'],
}).fontFamily;

// Paleta (base + tons derivados para dar profundidade 2.5D)
export const C = {
	cream: '#F5EFE6',
	creamDeep: '#EADFCF',
	paper: '#FFFDF8',
	ink: '#1A1A1A',
	butter: '#FFC93C',
	butterLight: '#FFE7A3',
	butterDark: '#E3A92A',
	butterDeep: '#C98A1E',
	denim: '#3B5B8C',
	denimLight: '#5576A8',
	denimDark: '#2E4A75',
	denimDeep: '#24395A',
	crust: '#D08B2F',
	crustDeep: '#A86C22',
	crumb: '#F4D79B',
} as const;

// Área segura do Reels: nada importante nos 250px do topo nem nos 400px de baixo
export const SAFE = {top: 250, bottom: 1520, side: 80} as const;

// Linguagem de movimento (motion-art-direction: personalidade "Playful")
export const SPRING = {
	pop: {damping: 11, stiffness: 190, mass: 0.8},
	glide: {damping: 16, stiffness: 110},
	soft: {damping: 200},
	bouncy: {damping: 8, stiffness: 150},
} as const;

export const EASE = {
	inOut: Easing.bezier(0.45, 0, 0.55, 1),
	out: Easing.bezier(0.16, 1, 0.3, 1),
	in: Easing.bezier(0.7, 0, 0.84, 0),
	back: Easing.bezier(0.34, 1.56, 0.64, 1),
} as const;

export const CLAMP = {
	extrapolateLeft: 'clamp',
	extrapolateRight: 'clamp',
} as const;
