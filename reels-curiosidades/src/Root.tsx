import {AbsoluteFill, Composition, Folder} from 'remotion';
import {Background} from './components/Background';
import {Curiosidades} from './Curiosidades';
import {Scene1Hook} from './scenes/Scene1Hook';
import {Scene2Caneta} from './scenes/Scene2Caneta';
import {Scene3Jeans} from './scenes/Scene3Jeans';
import {Scene4Torrada} from './scenes/Scene4Torrada';
import {Scene5Final} from './scenes/Scene5Final';
import {DUR, FPS, TOTAL} from './timeline';

const withBg = (Scene: React.FC) => {
	const Wrapped: React.FC = () => (
		<AbsoluteFill>
			<Background />
			<Scene />
		</AbsoluteFill>
	);
	return Wrapped;
};

const Cena1 = withBg(Scene1Hook);
const Cena2 = withBg(Scene2Caneta);
const Cena3 = withBg(Scene3Jeans);
const Cena4 = withBg(Scene4Torrada);
const Cena5 = withBg(Scene5Final);

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="Curiosidades" component={Curiosidades} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
		<Folder name="Cenas">
			<Composition id="Cena1-Gancho" component={Cena1} durationInFrames={DUR.hook} fps={FPS} width={1080} height={1920} />
			<Composition id="Cena2-Caneta" component={Cena2} durationInFrames={DUR.caneta} fps={FPS} width={1080} height={1920} />
			<Composition id="Cena3-Jeans" component={Cena3} durationInFrames={DUR.jeans} fps={FPS} width={1080} height={1920} />
			<Composition id="Cena4-Torrada" component={Cena4} durationInFrames={DUR.torrada} fps={FPS} width={1080} height={1920} />
			<Composition id="Cena5-Fechamento" component={Cena5} durationInFrames={DUR.final} fps={FPS} width={1080} height={1920} />
		</Folder>
	</>
);
