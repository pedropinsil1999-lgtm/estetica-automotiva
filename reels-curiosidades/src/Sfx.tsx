// import {Audio} from '@remotion/media';
// import {Sequence, staticFile} from 'remotion';
import {START, T1, T2, T3, T4, T5} from './timeline';

/**
 * TIMELINE DE EFEITOS SONOROS
 * ---------------------------
 * Não havia arquivos de áudio disponíveis, então os <Audio> estão comentados.
 * Para ativar:
 *   1. coloque os arquivos em public/sfx/  (pop.wav, whoosh.wav, splat.wav)
 *   2. descomente os imports acima e os blocos abaixo
 *
 * Os frames vêm de timeline.ts, então continuam certos se você mexer nos tempos.
 * O número no comentário é o frame global atual (30fps) e o segundo correspondente.
 */

// "pop" na entrada de cada texto
export const POP_CUES = [
	START.hook + T1.capA[0], //    5  (0.17s) "3 coisas da sua casa"
	START.hook + T1.capB[0], //   46  (1.53s) "com um motivo secreto"
	START.caneta + T2.cap1[0], //  98  (3.27s) "Sabe esse furinho na tampa da caneta?"
	START.caneta + T2.cap2a[0], // 178  (5.93s) "Ele deixa o ar passar"
	START.caneta + T2.cap2b[0], // 236  (7.87s) "se alguém engolir a tampa"
	START.caneta + T2.cap3[0], //  290  (9.67s) "É um item de segurança"
	START.jeans + T3.cap1[0], //   368 (12.27s) "E esse bolsinho pequeno do jeans?"
	START.jeans + T3.cap2[0], //   446 (14.87s) "Foi criado pra guardar relógio de bolso"
	START.jeans + T3.cap3[0], //   526 (17.53s) "O relógio sumiu."
	START.jeans + T3.cap3[0] + T3.cap3SecondPart, // 562 (18.73s) "O bolso ficou."
	START.torrada + T4.cap1a[0], // 638 (21.27s) "E a torrada que sempre cai"
	START.torrada + T4.cap1b[0], // 690 (23.00s) "com a manteiga pra baixo?"
	START.torrada + T4.cap2[0], //  746 (24.87s) "Não é azar, é física"
	START.torrada + T4.cap3a[0], // 820 (27.33s) "Da altura da mesa,"
	START.torrada + T4.cap3b[0], // 872 (29.07s) "ela só gira meia volta"
	START.final + T5.cap[0], //     942 (31.40s) "Qual dessas você não sabia?"
];

// "whoosh" em cada transição (começa 2 frames antes do slide)
export const WHOOSH_CUES = [
	START.caneta - 2, //  82 (2.73s)  Cena 1 -> 2
	START.jeans - 2, //  352 (11.73s) Cena 2 -> 3
	START.torrada - 2, // 622 (20.73s) Cena 3 -> 4
	START.final - 2, //  922 (30.73s) Cena 4 -> 5
];

// "splat" quando a torrada toca o chão
export const SPLAT_CUE = START.torrada + T4.splat; // 814 (27.13s)

export const Sfx: React.FC = () => {
	return (
		<>
			{/*
			{POP_CUES.map((f) => (
				<Sequence key={`pop-${f}`} from={f} layout="none">
					<Audio src={staticFile('sfx/pop.wav')} volume={0.6} />
				</Sequence>
			))}

			{WHOOSH_CUES.map((f) => (
				<Sequence key={`whoosh-${f}`} from={f} layout="none">
					<Audio src={staticFile('sfx/whoosh.wav')} volume={0.5} />
				</Sequence>
			))}

			<Sequence from={SPLAT_CUE} layout="none">
				<Audio src={staticFile('sfx/splat.wav')} volume={0.8} />
			</Sequence>
			*/}
		</>
	);
};
