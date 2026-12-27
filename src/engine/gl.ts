type UniformValue = number | readonly number[];
export type UniformValues = Readonly<Record<string, UniformValue>>;

export interface ShaderProgram {
  /** Starts to compile it. Asking whether it is ready, or using it, does so as well. */
  start(): void;
  /** True once the program has linked. Never waits for the link; throws if it failed. */
  isReady(): boolean;
  /** Waits for the link if it is still running, then binds the program with these values. */
  use(values: UniformValues): void;
  /** Frees the underlying WebGL program and any unlinked shaders. */
  dispose(): void;
}

const GLSL_HEADER = "#version 300 es\n";
/** Pause between two looks at a link whose program nobody needs any more. */
const ABANDONED_LINK_POLL_MS = 500;

const FULLSCREEN_VERTEX = `${GLSL_HEADER}
void main(){
  gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
}`;

type UniformSetter = (location: WebGLUniformLocation, value: UniformValue) => void;

function uniformSetters(gl: WebGL2RenderingContext): ReadonlyMap<number, UniformSetter> {
  const asArray = (value: UniformValue) => (typeof value === "number" ? [value] : value);
  const asNumber = (value: UniformValue) => (typeof value === "number" ? value : (value[0] ?? 0));
  return new Map<number, UniformSetter>([
    [gl.FLOAT, (l, v) => gl.uniform1f(l, asNumber(v))],
    [gl.FLOAT_VEC2, (l, v) => gl.uniform2fv(l, asArray(v))],
    [gl.FLOAT_VEC3, (l, v) => gl.uniform3fv(l, asArray(v))],
    [gl.FLOAT_VEC4, (l, v) => gl.uniform4fv(l, asArray(v))],
    [gl.FLOAT_MAT4, (l, v) => gl.uniformMatrix4fv(l, false, asArray(v))],
    [gl.UNSIGNED_INT, (l, v) => gl.uniform1ui(l, asNumber(v))],
    [gl.INT, (l, v) => gl.uniform1i(l, asNumber(v))],
    [gl.BOOL, (l, v) => gl.uniform1i(l, asNumber(v))],
    [gl.SAMPLER_2D, (l, v) => gl.uniform1i(l, asNumber(v))],
    [gl.UNSIGNED_INT_SAMPLER_2D, (l, v) => gl.uniform1i(l, asNumber(v))],
    [gl.SAMPLER_2D_ARRAY, (l, v) => gl.uniform1i(l, asNumber(v))],
    [gl.SAMPLER_3D, (l, v) => gl.uniform1i(l, asNumber(v))],
    [gl.SAMPLER_CUBE, (l, v) => gl.uniform1i(l, asNumber(v))],
  ]);
}

interface Uniform {
  readonly name: string;
  readonly location: WebGLUniformLocation;
  readonly set: UniformSetter;
}

/** Starts compiling a shader; its status is read only when the program link fails. */
function startShader(gl: WebGL2RenderingContext, type: number, source: string, name: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error(`Cannot create the ${name} shader.`);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

/** The first compile error of the shaders, else the link error. */
function buildError(gl: WebGL2RenderingContext, program: WebGLProgram, shaders: readonly WebGLShader[], name: string): Error {
  const broken = shaders.find((shader) => !gl.getShaderParameter(shader, gl.COMPILE_STATUS));
  if (broken) return new Error(`${name} shader: ${gl.getShaderInfoLog(broken) ?? "unknown error"}`);
  return new Error(`${name} program: ${gl.getProgramInfoLog(program) ?? "unknown error"}`);
}

function activeUniforms(gl: WebGL2RenderingContext, program: WebGLProgram): Uniform[] {
  const setters = uniformSetters(gl);
  const uniforms: Uniform[] = [];
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let index = 0; index < count; index++) {
    const info = gl.getActiveUniform(program, index);
    const location = info && gl.getUniformLocation(program, info.name);
    const set = info && setters.get(info.type);
    if (!info || !location || !set) continue;
    uniforms.push({ name: info.name.replace(/\[0\]$/, ""), location, set });
  }
  return uniforms;
}

/** A program that shades every pixel of its target. */
export function createProgram(gl: WebGL2RenderingContext, fragmentSource: string, name: string): ShaderProgram {
  return linkProgram(gl, { vertex: FULLSCREEN_VERTEX, fragment: GLSL_HEADER + fragmentSource }, name);
}

export interface ShaderSources {
  readonly vertex: string;
  readonly fragment: string;
}

/** A program that draws a mesh with its own vertex shader. */
export function createMeshProgram(gl: WebGL2RenderingContext, { vertex, fragment }: ShaderSources, name: string): ShaderProgram {
  return linkProgram(gl, { vertex: GLSL_HEADER + vertex, fragment: GLSL_HEADER + fragment }, name);
}

/** Compiled only when somebody asks for it: a headset's browser hangs while it works on shaders that nothing needs. */
function linkProgram(gl: WebGL2RenderingContext, sources: ShaderSources, name: string): ShaderProgram {
  let started: StartedProgram | null = null;
  let isDisposed = false;
  const program = (): StartedProgram => {
    if (isDisposed) throw new Error(`${name} program: used after it was freed`);
    return (started ??= startProgram(gl, sources, name));
  };
  return {
    start: () => void program(),
    isReady: () => program().isReady(),
    use: (values) => program().use(values),
    dispose() {
      isDisposed = true;
      started?.dispose();
    },
  };
}

type StartedProgram = Omit<ShaderProgram, "start">;

/**
 * Compiles and links in the background. With KHR_parallel_shader_compile
 * the link runs in the background: a large shader takes many seconds on
 * Windows (ANGLE/D3D), and reading the link status earlier blocks the page.
 * Every active uniform must be present in the values passed to `use`, so a
 * missing input fails loudly.
 */
function startProgram(gl: WebGL2RenderingContext, { vertex, fragment }: ShaderSources, name: string): StartedProgram {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const program = gl.createProgram();
  const shaders = [
    startShader(gl, gl.VERTEX_SHADER, vertex, name),
    startShader(gl, gl.FRAGMENT_SHADER, fragment, name),
  ];
  for (const shader of shaders) gl.attachShader(program, shader);
  gl.linkProgram(program);

  let uniforms: Uniform[] | null = null;
  let shadersDeleted = false;
  let disposed = false;

  const deleteShaders = (): void => {
    if (shadersDeleted) return;
    shadersDeleted = true;
    for (const shader of shaders) gl.deleteShader(shader);
  };

  const linked = (): Uniform[] => {
    if (uniforms) return uniforms;
    if (gl.isContextLost()) throw new GpuContextLostError();
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw buildError(gl, program, shaders, name);
    deleteShaders();
    uniforms = activeUniforms(gl, program);
    return uniforms;
  };

  const isLinking = (): boolean =>
    !uniforms && parallel !== null && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR);

  /** To delete a program that still links stops the browser's GPU process until the link is done, and the page with it. */
  const deleteOnceLinked = (): void => {
    if (isLinking()) {
      setTimeout(deleteOnceLinked, ABANDONED_LINK_POLL_MS);
      return;
    }
    deleteShaders();
    gl.deleteProgram(program);
  };

  return {
    isReady() {
      if (gl.isContextLost()) throw new GpuContextLostError();
      if (isLinking()) return false;
      linked();
      return true;
    },
    use(values) {
      const active = linked();
      gl.useProgram(program);
      for (const { name: uniformName, location, set } of active) {
        const value = values[uniformName];
        if (value === undefined) throw new Error(`${name} program: missing uniform ${uniformName}`);
        set(location, value);
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      deleteOnceLinked();
    },
  };
}

export function drawFullscreenTriangle(gl: WebGL2RenderingContext): void {
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/** The browser reset or lost the WebGL 2 context; recoverable without masking WebGL 2 support. */
export class GpuContextLostError extends Error {
  constructor(message = "Graphics context was reset by the device. Restoring view…") {
    super(message);
    this.name = "GpuContextLostError";
  }
}

/** WebGPU reported a fault that another try will not cure, so the host should start again with something simpler. */
export class WebGpuFailureError extends GpuContextLostError {
  constructor(readonly detail: string) {
    super("WebGPU stopped working on this device. Starting the view again…");
    this.name = "WebGpuFailureError";
  }
}

/** The GPU refused to allocate or attach a render target, in practice because it ran out of memory. */
export class GpuAllocationError extends Error {
  constructor(
    readonly framebufferStatus: number,
    readonly glError: number,
    message?: string,
  ) {
    super(message ?? `The GPU could not set up a render target (framebuffer status 0x${framebufferStatus.toString(16)}, GL error 0x${glError.toString(16)}).`);
    this.name = "GpuAllocationError";
  }
}

const MAX_ERROR_DRAIN = 16;

function discardPendingErrors(gl: WebGL2RenderingContext): void {
  if (gl.isContextLost()) return;
  for (let i = 0; i < MAX_ERROR_DRAIN; i++) {
    if (gl.getError() === gl.NO_ERROR) break;
  }
}

interface TextureOptions {
  readonly internalFormat: number;
  readonly width: number;
  readonly height: number;
  readonly repeat?: boolean;
  readonly mipmaps?: boolean;
  /** Reads single texels only. Textures of whole numbers allow nothing else. */
  readonly nearest?: boolean;
}

function mipLevelCount(width: number, height: number): number {
  return 1 + Math.floor(Math.log2(Math.max(width, height)));
}

export function createTexture2D(gl: WebGL2RenderingContext, options: TextureOptions): WebGLTexture {
  if (gl.isContextLost()) throw new GpuContextLostError();
  const texture = gl.createTexture();
  if (!texture) throw gl.isContextLost() ? new GpuContextLostError() : new GpuAllocationError(0, gl.getError());
  const wrap = options.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  const levels = options.mipmaps ? mipLevelCount(options.width, options.height) : 1;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  discardPendingErrors(gl);
  gl.texStorage2D(gl.TEXTURE_2D, levels, options.internalFormat, options.width, options.height);
  const allocationError = gl.getError();
  if (allocationError !== gl.NO_ERROR) {
    gl.deleteTexture(texture);
    if (gl.isContextLost() || allocationError === gl.CONTEXT_LOST_WEBGL) throw new GpuContextLostError();
    throw new GpuAllocationError(0, allocationError);
  }
  const filter = options.nearest ? gl.NEAREST : gl.LINEAR;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, options.mipmaps ? gl.LINEAR_MIPMAP_LINEAR : filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  return texture;
}

export function createFramebuffer(gl: WebGL2RenderingContext, texture: WebGLTexture): WebGLFramebuffer {
  if (gl.isContextLost()) throw new GpuContextLostError();
  const framebuffer = gl.createFramebuffer();
  if (!framebuffer) throw gl.isContextLost() ? new GpuContextLostError() : new GpuAllocationError(0, gl.getError());
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteFramebuffer(framebuffer);
    const glError = gl.getError();
    if (gl.isContextLost() || glError === gl.CONTEXT_LOST_WEBGL) throw new GpuContextLostError();
    throw new GpuAllocationError(status, glError);
  }
  return framebuffer;
}

export function bindTexture(gl: WebGL2RenderingContext, unit: number, target: number, texture: WebGLTexture): void {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(target, texture);
}

/** A texture with the framebuffer that draws into it. */
export interface RenderTexture {
  readonly texture: WebGLTexture;
  readonly framebuffer: WebGLFramebuffer;
}

/** A square repeating texture of `size` texels with its framebuffer. */
export function createRenderTexture(gl: WebGL2RenderingContext, internalFormat: number, size: number): RenderTexture {
  const texture = createTexture2D(gl, { internalFormat, width: size, height: size, repeat: true });
  return { texture, framebuffer: createFramebuffer(gl, texture) };
}

export function deleteRenderTexture(gl: WebGL2RenderingContext, target: RenderTexture): void {
  gl.deleteTexture(target.texture);
  gl.deleteFramebuffer(target.framebuffer);
}

const BAKE_STRIP_ROWS = 256;

export interface StripTarget {
  readonly framebuffer: WebGLFramebuffer;
  readonly size: number;
  readonly stripRows?: number;
}

/** Draws a single horizontal strip range of a square target, flushing so the GPU never stalls. */
export function drawStripSlice(
  gl: WebGL2RenderingContext,
  target: StripTarget,
  range: { readonly startRow: number; readonly rowCount: number },
): void {
  const height = Math.min(range.rowCount, target.size - range.startRow);
  if (height <= 0) return;
  gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
  gl.viewport(0, 0, target.size, target.size);
  gl.enable(gl.SCISSOR_TEST);
  gl.scissor(0, range.startRow, target.size, height);
  drawFullscreenTriangle(gl);
  gl.flush();
  gl.disable(gl.SCISSOR_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}

/** Draws the bound program over a square target in horizontal strips, so no single draw stalls the GPU. */
export function drawInStrips(
  gl: WebGL2RenderingContext,
  framebuffer: WebGLFramebuffer,
  size: number | { readonly width: number; readonly height: number },
  stripRows = BAKE_STRIP_ROWS,
): void {
  const { width, height } = typeof size === "number" ? { width: size, height: size } : size;
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.viewport(0, 0, width, height);
  gl.enable(gl.SCISSOR_TEST);
  for (let y = 0; y < height; y += stripRows) {
    gl.scissor(0, y, width, Math.min(stripRows, height - y));
    drawFullscreenTriangle(gl);
    gl.flush();
  }
  gl.disable(gl.SCISSOR_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}
