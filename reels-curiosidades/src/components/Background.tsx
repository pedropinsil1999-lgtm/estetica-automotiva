import {AbsoluteFill} from 'remotion';
import {C} from '../theme';

// Fundo estático (não se move): garante que o primeiro e o último frame casem no loop.
export const Background: React.FC = () => (
	<AbsoluteFill
		style={{
			backgroundColor: C.cream,
			backgroundImage: `radial-gradient(ellipse 80% 60% at 50% 48%, #FAF6EF 0%, ${C.cream} 55%, #ECE2D3 100%)`,
		}}
	/>
);
