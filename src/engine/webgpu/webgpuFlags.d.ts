/** Bit flags the browser defines at run time and TypeScript's DOM library does not declare. */
declare const GPUShaderStage: { readonly VERTEX: 1; readonly FRAGMENT: 2; readonly COMPUTE: 4 };
declare const GPUMapMode: { readonly READ: 1; readonly WRITE: 2 };
declare const GPUBufferUsage: {
  readonly MAP_READ: 1;
  readonly COPY_SRC: 4;
  readonly COPY_DST: 8;
  readonly UNIFORM: 64;
  readonly STORAGE: 128;
  readonly INDIRECT: 256;
};
declare const GPUTextureUsage: {
  readonly COPY_SRC: 1;
  readonly COPY_DST: 2;
  readonly TEXTURE_BINDING: 4;
  readonly STORAGE_BINDING: 8;
  readonly RENDER_ATTACHMENT: 16;
};
