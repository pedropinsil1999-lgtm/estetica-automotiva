// Gera src/art/vapor.json: 3 fios de vapor subindo (Lottie escrito à mão).
import { writeFileSync } from "node:fs";

const fr = 30, op = 72;
const ease = { i: { x: [0.4], y: [1] }, o: { x: [0.6], y: [0] } };
const ease2 = { i: { x: 0.4, y: 1 }, o: { x: 0.6, y: 0 } };
const kf = (t, s, e = ease) => ({ t, s, ...e });

function fio(ind, x, delay, alto) {
  const t = (n) => (n + delay) % op;
  const st = delay;
  return {
    ddd: 0, ind, ty: 4, nm: `fio${ind}`, sr: 1, ao: 0, ip: 0, op, st: 0, bm: 0,
    ks: {
      o: { a: 1, k: [kf(st, [0]), kf(st + 12, [90]), kf(st + 40, [70]), kf(st + 56, [0]), { t: op, s: [0] }] },
      r: { a: 0, k: 0 },
      p: { a: 1, k: [{ t: st, s: [x, 150, 0], ...ease2 }, { t: st + 56, s: [x, 150 - alto, 0] }] },
      a: { a: 0, k: [0, 0, 0] },
      s: { a: 0, k: [100, 100, 100] },
    },
    shapes: [{
      ty: "gr", nm: "g",
      it: [
        { ty: "sh", nm: "p", ks: { a: 0, k: {
          c: false,
          v: [[0, 50], [0, 0], [0, -50]],
          i: [[0, 0], [-16, 14], [16, 14]],
          o: [[-16, -14], [16, -14], [0, 0]],
        } } },
        { ty: "tm", nm: "t", m: 1, o: { a: 0, k: 0 },
          s: { a: 1, k: [kf(st, [0]), kf(st + 56, [70])] },
          e: { a: 1, k: [kf(st, [20]), kf(st + 30, [100])] } },
        { ty: "st", nm: "s", c: { a: 0, k: [1, 0.945, 0.839, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 9 }, lc: 2, lj: 2 },
        { ty: "tr", p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
      ],
    }],
  };
}

const anim = {
  v: "5.7.4", fr, ip: 0, op, w: 220, h: 220, nm: "vapor", ddd: 0, assets: [],
  layers: [fio(1, 70, 0, 60), fio(2, 110, 14, 75), fio(3, 150, 6, 55)],
};
writeFileSync(new URL("../src/art/vapor.json", import.meta.url), JSON.stringify(anim));
console.log("vapor.json ok");
