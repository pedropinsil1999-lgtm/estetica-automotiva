/**
 * Linha do tempo central. Cenas e efeitos sonoros leem daqui,
 * então mudar um número aqui mantém imagem e som sincronizados.
 *
 * Frames LOCAIS de cada cena (0 = início da cena, já contando a transição de entrada).
 * Cada transição dura 12 frames e é centrada no segundo exato do roteiro.
 */
export const FPS = 30;
export const TRANSITION = 12;

export const DUR = {
	hook: 96, // 0s a 3s
	caneta: 282, // 3s a 12s
	jeans: 282, // 12s a 21s
	torrada: 312, // 21s a 31s
	final: 126, // 31s a 35s
} as const;

// Frame GLOBAL em que cada cena começa
export const START = {
	hook: 0,
	caneta: DUR.hook - TRANSITION, // 84
	jeans: DUR.hook + DUR.caneta - 2 * TRANSITION, // 354
	torrada: DUR.hook + DUR.caneta + DUR.jeans - 3 * TRANSITION, // 624
	final: DUR.hook + DUR.caneta + DUR.jeans + DUR.torrada - 4 * TRANSITION, // 924
} as const;

export const TOTAL =
	DUR.hook + DUR.caneta + DUR.jeans + DUR.torrada + DUR.final - 4 * TRANSITION; // 1050 = 35s

// [entrada, saída] dos textos. Sem saída = fica até a transição.
export const T1 = {
	capA: [5, 44],
	capB: [46],
	objPop: [3, 7, 11],
	objGlide: [16, 19, 22],
	qShrink: 10,
	pulseFrom: 40,
} as const;

export const T2 = {
	cap1: [14, 92],
	zoomIn: [24, 70],
	ring: 62,
	cap2a: [94, 150],
	cap2b: [152, 204],
	air: [100, 206],
	pullBack: [200, 238],
	cap3: [206],
	shield: 216,
} as const;

export const T3 = {
	cap1: [14, 90],
	outline: 26,
	cap2: [92, 170],
	watchDrop: 100,
	cap3: [172],
	cap3SecondPart: 36, // "O bolso ficou." entra 36 frames depois de "O relógio sumiu."
	vanish: 174,
} as const;

export const T4 = {
	cap1a: [14, 64],
	cap1b: [66, 120],
	ruler: 20,
	nudge: [72, 90],
	gauge: 86,
	arc: 92,
	tip: [90, 104],
	fall: [104, 190],
	cap2: [122, 194],
	splat: 190,
	cap3a: [196, 246],
	cap3b: [248],
} as const;

export const T5 = {
	q: 4,
	objPop: [8, 11, 14],
	cap: [18, 96],
	badges: [30, 34, 38],
	exit: [98, 101, 104],
	qGrow: [100, 124],
} as const;
