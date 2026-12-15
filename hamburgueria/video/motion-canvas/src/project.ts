import { makeProject } from "@motion-canvas/core";
import pedido from "./scenes/pedido?scene";

export default makeProject({
  scenes: [pedido],
  variables: { espera: 25 },
});
