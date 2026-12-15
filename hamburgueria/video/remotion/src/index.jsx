import { Composition, registerRoot } from "remotion";
import { Comercial } from "./Comercial.jsx";

const Root = () => (
  <Composition
    id="Comercial"
    component={Comercial}
    durationInFrames={12 * 30}
    fps={30}
    width={720}
    height={1280}
  />
);

registerRoot(Root);
