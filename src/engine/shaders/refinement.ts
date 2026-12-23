import { COMMON } from "./common";

export const BLOCK_SIZE = 4;
export const WARMUP_SAMPLES = 20;

/** Classify a whole block together so adjacent fragments can skip the ray march together. */
export const REFINEMENT = /* glsl */ `
${COMMON}
uniform sampler2D earlier, latest;
out vec4 frag;

void main(){
  const int blockSize=${BLOCK_SIZE};
  ivec2 origin=ivec2(gl_FragCoord.xy)*blockSize;
  ivec2 limit=textureSize(latest,0)-1;
  float sum=0.,peak=0.;
  for(int y=0;y<blockSize;y++)for(int x=0;x<blockSize;x++){
    ivec2 p=min(origin+ivec2(x,y),limit);
    vec4 a=texelFetch(earlier,p,0);
    vec4 b=texelFetch(latest,p,0);
    // Consecutive running averages differ by (new sample - old mean) / n.
    // Include aperture changes so sun shafts continue resolving at silhouettes.
    vec4 delta=abs(b-a)*${WARMUP_SAMPLES}./(vec4(.08,.08,.08,1.)+b);
    float error=max(max(delta.r,delta.g),max(delta.b,delta.a));
    sum+=error*error;
    peak=max(peak,error);
  }
  float meanSquare=sum/float(blockSize*blockSize);
  frag=vec4(peak>.042||meanSquare>.013*.013?1.:0.);
}
`;
