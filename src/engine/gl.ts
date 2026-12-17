export type UniformValue = number | readonly number[];
export type UniformValues = Readonly<Record<string, UniformValue>>;

export interface ShaderProgram {
  use(values: UniformValues): void;
}

export const GLSL_HEADER = "#version 300 es\n";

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
    [gl.UNSIGNED_INT, (l, v) => gl.uniform1ui(l, asNumber(v))],
    [gl.INT, (l, v) => gl.uniform1i(l, asNumber(v))],
    [gl.BOOL, (l, v) => gl.uniform1i(l, asNumber(v))],
    [gl.SAMPLER_2D, (l, v) => gl.uniform1i(l, asNumber(v))],
    [gl.SAMPLER_3D, (l, v) => gl.uniform1i(l, asNumber(v))],
  ]);
}

function compileShader(gl: WebGL2RenderingContext, type: number, source: string, name: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error(`Cannot create the ${name} shader.`);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(`${name} shader: ${gl.getShaderInfoLog(shader) ?? "unknown error"}`);
  }
  return shader;
}

/**
 * Compiles a full-screen fragment program. Every active uniform must be
 * present in the values passed to `use`, so a missing input fails loudly.
 */
export function createProgram(gl: WebGL2RenderingContext, fragmentSource: string, name: string): ShaderProgram {
  const program = gl.createProgram();
  const vertex = compileShader(gl, gl.VERTEX_SHADER, FULLSCREEN_VERTEX, name);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, GLSL_HEADER + fragmentSource, name);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`${name} program: ${gl.getProgramInfoLog(program) ?? "unknown error"}`);
  }

  const setters = uniformSetters(gl);
  const uniforms: { name: string; location: WebGLUniformLocation; set: UniformSetter }[] = [];
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let index = 0; index < count; index++) {
    const info = gl.getActiveUniform(program, index);
    const location = info && gl.getUniformLocation(program, info.name);
    const set = info && setters.get(info.type);
    if (!info || !location || !set) continue;
    uniforms.push({ name: info.name.replace(/\[0\]$/, ""), location, set });
  }

  return {
    use(values) {
      gl.useProgram(program);
      for (const { name: uniformName, location, set } of uniforms) {
        const value = values[uniformName];
        if (value === undefined) throw new Error(`${name} program: missing uniform ${uniformName}`);
        set(location, value);
      }
    },
  };
}

export function drawFullscreenTriangle(gl: WebGL2RenderingContext): void {
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

export interface TextureOptions {
  readonly internalFormat: number;
  readonly width: number;
  readonly height: number;
  readonly repeat?: boolean;
  readonly mipmaps?: boolean;
}

export function mipLevelCount(width: number, height: number): number {
  return 1 + Math.floor(Math.log2(Math.max(width, height)));
}

export function createTexture2D(gl: WebGL2RenderingContext, options: TextureOptions): WebGLTexture {
  const texture = gl.createTexture();
  const wrap = options.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  const levels = options.mipmaps ? mipLevelCount(options.width, options.height) : 1;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, levels, options.internalFormat, options.width, options.height);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, options.mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  return texture;
}

export function createFramebuffer(gl: WebGL2RenderingContext, texture: WebGLTexture): WebGLFramebuffer {
  const framebuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  if (status !== gl.FRAMEBUFFER_COMPLETE) throw new Error("This GPU cannot render to a float texture.");
  return framebuffer;
}

export function bindTexture(gl: WebGL2RenderingContext, unit: number, target: number, texture: WebGLTexture): void {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(target, texture);
}
