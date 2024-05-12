// renderer
// maybe it has a grid size, it has the canvas and context
// it has the image for the grid

class Renderer {
  ctx: CanvasRenderingContext2D;
  constructor (ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }
}

export default Renderer;
