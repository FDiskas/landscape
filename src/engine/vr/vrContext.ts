let context: WebGL2RenderingContext | null = null;

/**
 * The page's small WebGL context for the headset: WebXR draws through WebGL whatever draws the page. It only ever
 * builds a few tiny shaders, so opening it stalls nothing. A lost one is replaced.
 */
export function vrContext(): WebGL2RenderingContext {
  if (context && !context.isContextLost()) return context;
  context = document.createElement("canvas").getContext("webgl2", { alpha: false, antialias: false, xrCompatible: true });
  if (!context) throw new Error("This browser cannot draw for a headset.");
  // Panoramas are kept as floats, and a context draws into those only once it was asked for them.
  context.getExtension("EXT_color_buffer_float");
  context.getExtension("EXT_color_buffer_half_float");
  return context;
}
