// Comercial 9:16 da Chapa 47 (12 s, 30 fps). Formato pensado para Reels / Status.
import { loadFont } from "@remotion/fonts";
import {
  AbsoluteFill, Easing, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import { LAYERS, RECIPES, stack } from "../../../src/art/layers.js";

loadFont({ family: "Bowlby One", url: staticFile("BowlbyOne-Regular.ttf") });
loadFont({ family: "Familjen Grotesk", url: staticFile("FamiljenGrotesk-Bold.ttf"), weight: "700" });

const C = {
  mostarda: "#FFB81C", marrom: "#1E0F08", ketchup: "#E5341D", creme: "#FFF1D6",
};
const DISPLAY = "'Bowlby One', sans-serif";
const BODY = "'Familjen Grotesk', sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };

const Layer = ({ id, y }) => {
  const L = LAYERS[id];
  return (
    <g transform={`translate(0 ${y})`}>
      {L.paths.map((p, i) => (
        <path key={i} d={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} strokeLinecap="round" />
      ))}
      <path d={L.paths[0].d} fill="none" stroke={C.marrom} strokeWidth="5" strokeLinejoin="round" />
    </g>
  );
};

// Burger que se monta camada por camada, de baixo para cima
const Burger = ({ recipe, start = 0, gap = 5, width = 560 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { items, height } = stack(recipe);
  const n = items.length;
  return (
    <svg viewBox={`-10 -400 420 ${height + 420}`} width={width} style={{ overflow: "visible" }}>
      <ellipse cx="200" cy={height + 6} rx="190" ry="16" fill="rgba(0,0,0,.25)" />
      {items.map((it, i) => {
        const order = i; // base primeiro
        const s = spring({ frame: frame - start - order * gap, fps, config: { damping: 11, mass: 0.7 } });
        const drop = interpolate(s, [0, 1], [-700, 0]);
        const squash = interpolate(s, [0.85, 1, 1.08], [1, 1, 0.9], clamp);
        return (
          <g key={i} opacity={s > 0.001 ? 1 : 0} transform={`translate(0 ${drop})`}>
            <g transform={`translate(200 ${it.y + LAYERS[it.id].h}) scale(1 ${squash}) translate(-200 ${-(it.y + LAYERS[it.id].h)})`}>
              <Layer id={it.id} y={it.y} />
            </g>
          </g>
        );
      })}
    </svg>
  );
};

const Slam = ({ children, at, color = C.marrom, size = 150, rotate = -4 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 9, stiffness: 160 } });
  return (
    <div
      style={{
        fontFamily: DISPLAY, fontSize: size, lineHeight: 0.92, color,
        scale: interpolate(s, [0, 1], [2.4, 1]),
        opacity: interpolate(frame - at, [0, 3], [0, 1], clamp),
        rotate: `${rotate}deg`,
      }}
    >
      {children}
    </div>
  );
};

const Caption = ({ text, from, to }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [from, from + 6, to - 6, to], [0, 1, 1, 0], clamp);
  return (
    <div style={{
      position: "absolute", left: 0, right: 0, bottom: 90, textAlign: "center",
      fontFamily: BODY, fontWeight: 700, fontSize: 44, color: C.marrom, opacity: o,
      translate: `0 ${interpolate(frame, [from, from + 8], [24, 0], clamp)}px`,
    }}>{text}</div>
  );
};

// Cena 1: palavras batendo na tela
const Intro = () => (
  <AbsoluteFill style={{ background: C.mostarda, justifyContent: "center", padding: 60, gap: 10 }}>
    <Slam at={2}>SMASH.</Slam>
    <Slam at={14} color={C.ketchup} rotate={3}>CROSTA.</Slam>
    <Slam at={26} size={118}>QUEIJO.</Slam>
  </AbsoluteFill>
);

// Cena 2: o burger se monta
const Build = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.mostarda, alignItems: "center", justifyContent: "center" }}>
      <div style={{
        position: "absolute", top: 110, fontFamily: DISPLAY, fontSize: 64, color: C.marrom,
        opacity: interpolate(frame, [0, 8], [0, 1], clamp),
      }}>DUPLO CHAPA</div>
      <div style={{ marginTop: -60 }}><Burger recipe={RECIPES.duplo} start={6} gap={6} width={520} /></div>
      <Caption text="pão brioche na manteiga" from={4} to={30} />
      <Caption text="2 carnes de 90 g, prensadas" from={30} to={56} />
      <Caption text="cheddar derretendo" from={56} to={84} />
    </AbsoluteFill>
  );
};

// Cena 3: fundo vira chapa, crosta e respingos
const Sizzle = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = Array.from({ length: 26 }, (_, i) => i);
  return (
    <AbsoluteFill style={{ background: C.marrom, alignItems: "center", justifyContent: "center" }}>
      {sp.map((i) => {
        const a = (i / sp.length) * Math.PI * 2 + i;
        const t = ((frame + i * 3) % 30) / 30;
        return (
          <div key={i} style={{
            position: "absolute", width: 10, height: 10, borderRadius: 10, background: C.mostarda,
            left: 360 + Math.cos(a) * (120 + t * 300), top: 760 + Math.sin(a) * (40 + t * 160) - t * 260,
            opacity: 1 - t,
          }} />
        );
      })}
      <svg viewBox="0 -10 400 70" width="640" style={{
        position: "absolute", top: 700, overflow: "visible",
        scale: `${interpolate(spring({ frame, fps, config: { damping: 12 } }), [0, 1], [0.35, 1])} 1`,
      }}>
        <rect x="-40" y="44" width="480" height="22" rx="11" fill="#3B3430" />
        <Layer id="carne" y={0} />
      </svg>
      <div style={{ position: "absolute", top: 300, textAlign: "center", padding: "0 40px" }}>
        <Slam at={4} color={C.mostarda} size={112} rotate={-3}>CROSTA</Slam>
        <Slam at={12} color={C.creme} size={112} rotate={2}>QUE ESTALA</Slam>
      </div>
      <div style={{
        position: "absolute", bottom: 210, fontFamily: BODY, fontWeight: 700, fontSize: 38, color: C.creme,
        opacity: interpolate(frame, [20, 30], [0, 1], clamp),
      }}>prensada na chapa a 230 °C</div>
    </AbsoluteFill>
  );
};

// Cena 4: preço e chamada
const Offer = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 4, fps, config: { damping: 12 } });
  return (
    <AbsoluteFill style={{ background: C.ketchup, alignItems: "center", justifyContent: "center", gap: 28 }}>
      <div style={{ scale: interpolate(s, [0, 1], [0.6, 1]), opacity: s }}>
        <Burger recipe={RECIPES.duplo} start={-100} width={400} />
      </div>
      <div style={{ fontFamily: DISPLAY, fontSize: 70, color: C.creme, textAlign: "center", lineHeight: 1 }}>
        Duplo Chapa
      </div>
      <div style={{
        fontFamily: DISPLAY, fontSize: 130, color: C.mostarda, lineHeight: 1,
        translate: `0 ${interpolate(frame, [10, 22], [40, 0], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) })}px`,
        opacity: interpolate(frame, [10, 16], [0, 1], clamp),
      }}>R$ 34</div>
      <div style={{
        marginTop: 20, padding: "22px 44px", borderRadius: 999, background: C.marrom, color: C.creme,
        fontFamily: BODY, fontWeight: 700, fontSize: 40,
        opacity: interpolate(frame, [26, 34], [0, 1], clamp),
        translate: `0 ${interpolate(frame, [26, 34], [30, 0], clamp)}px`,
      }}>Peça pelo WhatsApp</div>
      <div style={{
        position: "absolute", top: 70, fontFamily: DISPLAY, fontSize: 46, color: C.marrom,
        opacity: interpolate(frame, [36, 44], [0, 1], clamp),
      }}>CHAPA 47</div>
    </AbsoluteFill>
  );
};

export const Comercial = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.mostarda }}>
      <Sequence durationInFrames={1.5 * fps}><Intro /></Sequence>
      <Sequence from={1.5 * fps} durationInFrames={3.5 * fps}><Build /></Sequence>
      <Sequence from={5 * fps} durationInFrames={3 * fps}><Sizzle /></Sequence>
      <Sequence from={8 * fps} durationInFrames={4 * fps}><Offer /></Sequence>
    </AbsoluteFill>
  );
};
