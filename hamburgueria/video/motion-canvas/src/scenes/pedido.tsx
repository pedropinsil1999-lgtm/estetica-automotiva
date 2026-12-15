// "Do pedido à sua porta" — roda ao vivo no site via <motion-canvas-player>.
// A variável `espera` (minutos) vem do site e atualiza o texto em tempo real.
import { Circle, Line, Node, Path, Rect, Txt, makeScene2D } from "@motion-canvas/2d";
import {
  all, chain, createRef, easeInOutCubic, easeOutBack, makeRef, sequence, useScene, waitFor,
} from "@motion-canvas/core";

const MOSTARDA = "#FFB81C";
const KETCHUP = "#E5341D";
const CREME = "#FFF1D6";
const CARVAO = "#3B2418";
const DISPLAY = "Bowlby One";
const BODY = "Familjen Grotesk";

const ICONS = [
  // celular
  "M-16 -26 h32 a6 6 0 0 1 6 6 v40 a6 6 0 0 1 -6 6 h-32 a6 6 0 0 1 -6 -6 v-40 a6 6 0 0 1 6 -6z M-6 14 h12",
  // chama
  "M0 -30 C14 -14 24 -4 22 10 C20 24 10 30 0 30 C-10 30 -20 24 -22 10 C-24 -2 -14 -8 -8 -20 C-6 -10 -2 -6 4 -4 C6 -14 4 -22 0 -30z",
  // sacola
  "M-24 -12 h48 l-4 40 h-40z M-12 -12 v-6 a12 12 0 0 1 24 0 v6",
  // casa
  "M-26 0 L0 -26 L26 0 M-18 -6 v32 h36 v-32 M-6 26 v-14 h12 v14",
];
const LABELS = ["Pedido feito", "Na chapa", "Embalado", "Na sua porta"];
const XS = [-450, -150, 150, 450];

export default makeScene2D(function* (view) {
  const espera = useScene().variables.get("espera", 25);

  const nodes: Node[] = [];
  const rings: Circle[] = [];
  const tempos: Txt[] = [];
  const trilho = createRef<Line>();
  const moto = createRef<Node>();
  const titulo = createRef<Txt>();

  view.add(
    <Node y={20}>
      <Txt
        ref={titulo}
        y={-190}
        fontFamily={DISPLAY}
        fontSize={40}
        fill={MOSTARDA}
        opacity={0}
        text={() => `Do pedido à sua porta em ≈ ${Math.round(espera())} min`}
      />
      <Line points={[[XS[0], 0], [XS[3], 0]]} stroke={CARVAO} lineWidth={10} lineCap="round" />
      <Line ref={trilho} points={[[XS[0], 0], [XS[3], 0]]} stroke={KETCHUP} lineWidth={10} lineCap="round" end={0} />
      {XS.map((x, i) => (
        <Node ref={makeRef(nodes, i)} x={x} scale={0}>
          <Circle ref={makeRef(rings, i)} size={128} fill={CARVAO} stroke={MOSTARDA} lineWidth={6} />
          <Path data={ICONS[i]} stroke={CREME} lineWidth={5} lineCap="round" lineJoin="round" scale={1.15} />
          <Txt y={104} fontFamily={BODY} fontWeight={700} fontSize={30} fill={CREME} text={LABELS[i]} />
          <Txt
            ref={makeRef(tempos, i)}
            y={144}
            fontFamily={BODY}
            fontSize={26}
            fill={MOSTARDA}
            text={() => (i === 0 ? "agora" : i === 1 ? "+3 min" : i === 2 ? "+12 min" : `≈${Math.round(espera())} min`)}
          />
        </Node>
      ))}
      <Node ref={moto} x={XS[2]} y={-4} opacity={0}>
        <Rect width={70} height={26} radius={13} fill={KETCHUP} y={-18} />
        <Rect width={34} height={30} radius={6} fill={MOSTARDA} x={-14} y={-44} />
        <Circle size={28} fill={CREME} stroke={CARVAO} lineWidth={6} x={-24} />
        <Circle size={28} fill={CREME} stroke={CARVAO} lineWidth={6} x={24} />
      </Node>
    </Node>,
  );

  yield* titulo().opacity(1, 0.5);

  {
    yield* nodes[0].scale(1, 0.5, easeOutBack);
    rings[0].fill(KETCHUP);
    for (let i = 1; i < 3; i++) {
      yield* all(trilho().end(i / 3, 0.7, easeInOutCubic), chain(waitFor(0.45), nodes[i].scale(1, 0.45, easeOutBack)));
      rings[i].fill(KETCHUP);
      yield* rings[i].scale(1.12, 0.12).to(1, 0.18);
    }
    yield* moto().opacity(1, 0.2);
    yield* all(
      trilho().end(1, 1.4, easeInOutCubic),
      moto().x(XS[3] - 6, 1.4, easeInOutCubic),
      sequence(0.1, moto().y(-12, 0.15).to(-4, 0.15), moto().y(-10, 0.15).to(-4, 0.15)),
      chain(waitFor(1.1), nodes[3].scale(1, 0.45, easeOutBack)),
    );
    rings[3].fill(KETCHUP);
    yield* all(moto().opacity(0, 0.3), rings[3].scale(1.15, 0.15).to(1, 0.25));
    yield* waitFor(1.6);
    yield* all(...nodes.map((n) => n.scale(0, 0.3)));
    yield* waitFor(0.2);
  }
});
