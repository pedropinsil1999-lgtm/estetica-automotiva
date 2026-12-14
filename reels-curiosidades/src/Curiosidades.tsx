import {springTiming, TransitionSeries} from '@remotion/transitions';
import {slide} from '@remotion/transitions/slide';
import {AbsoluteFill} from 'remotion';
import {Background} from './components/Background';
import {Scene1Hook} from './scenes/Scene1Hook';
import {Scene2Caneta} from './scenes/Scene2Caneta';
import {Scene3Jeans} from './scenes/Scene3Jeans';
import {Scene4Torrada} from './scenes/Scene4Torrada';
import {Scene5Final} from './scenes/Scene5Final';
import {Sfx} from './Sfx';
import {DUR, TRANSITION} from './timeline';

// Uma única família de transição (slide) com mola, nada linear
const timing = springTiming({config: {damping: 200}, durationInFrames: TRANSITION});

export const Curiosidades: React.FC = () => (
	<AbsoluteFill>
		<Background />
		<TransitionSeries>
			<TransitionSeries.Sequence name="1 · Gancho" durationInFrames={DUR.hook}>
				<Scene1Hook />
			</TransitionSeries.Sequence>
			<TransitionSeries.Transition presentation={slide({direction: 'from-right'})} timing={timing} />
			<TransitionSeries.Sequence name="2 · Tampa da caneta" durationInFrames={DUR.caneta}>
				<Scene2Caneta />
			</TransitionSeries.Sequence>
			<TransitionSeries.Transition presentation={slide({direction: 'from-bottom'})} timing={timing} />
			<TransitionSeries.Sequence name="3 · Bolsinho do jeans" durationInFrames={DUR.jeans}>
				<Scene3Jeans />
			</TransitionSeries.Sequence>
			<TransitionSeries.Transition presentation={slide({direction: 'from-right'})} timing={timing} />
			<TransitionSeries.Sequence name="4 · Torrada" durationInFrames={DUR.torrada}>
				<Scene4Torrada />
			</TransitionSeries.Sequence>
			<TransitionSeries.Transition presentation={slide({direction: 'from-bottom'})} timing={timing} />
			<TransitionSeries.Sequence name="5 · Fechamento" durationInFrames={DUR.final}>
				<Scene5Final />
			</TransitionSeries.Sequence>
		</TransitionSeries>
		<Sfx />
	</AbsoluteFill>
);
