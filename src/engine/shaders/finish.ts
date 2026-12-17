import { COMMON } from "./common";

/**
 * Lens and grade: bloom from the HDR mip chain, screen-space light shafts
 * through open sky, white balance, ACES tone curve, contrast, saturation,
 * vignette and grain. Writes display-referred sRGB.
 */
export const FINISH = /* glsl */ `
${COMMON}
uniform sampler2D image;
uniform vec2 resolution;
uniform float sourceHeight;
uniform float exposure, contrast, saturation, warmth, grain, vignette, bloom;
uniform vec2 emitter;
uniform vec3 shaft;
out vec4 frag;

vec3 aces(vec3 x){
  return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
}
vec3 encodeSrgb(vec3 c){
  return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
}
float dither(vec2 p){
  return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
}

vec3 lightShafts(vec2 uv,float noise,float lodBase){
  vec2 ray=emitter-uv;
  float r=length(ray*vec2(resolution.x/resolution.y,1.));
  if(shaft.r<=0.||r>1.1)return vec3(0);
  float stop=min(.99,.45/max(r,.001));
  float flux=0.;
  for(int i=0;i<24;i++){
    float t=(float(i)+noise)/24.;
    vec2 p=uv+ray*(t*stop);
    float aperture=textureLod(image,p,lodBase+1.).a;
    float base=textureLod(image,p,lodBase+5.).a;
    flux+=max(0.,aperture-.8*base)*(.4+t);
  }
  return shaft*(flux/24.)*exp(-4.*r)*(1.-smoothstep(.75,1.1,r));
}

void main(){
  vec2 uv=gl_FragCoord.xy/resolution;
  float lodBase=log2(max(sourceHeight/1080.,.25));
  vec4 source=textureLod(image,uv,0.);
  vec3 hdr=source.rgb;
  vec3 glow=textureLod(image,uv,lodBase+2.).rgb*.45
           +textureLod(image,uv,lodBase+4.).rgb*.35
           +textureLod(image,uv,lodBase+6.).rgb*.2;
  hdr+=(max(glow-1.4,0.)*.12+glow*.02)*bloom;
  float noise=dither(gl_FragCoord.xy);
  hdr+=lightShafts(uv,noise,lodBase);
  hdr*=vec3(1.+warmth*.09,1.,1.-warmth*.11);
  vec3 c=encodeSrgb(aces(hdr*exp2(exposure)*.78));
  c=mix(c,c*c*(3.-2.*c),contrast);
  float luma=dot(c,vec3(.2126,.7152,.0722));
  c=max(mix(vec3(luma),c,saturation),0.);
  vec2 edge=uv-.5;
  c*=1.-vignette*dot(edge,edge)*1.25;
  c+=(dither(gl_FragCoord.yx+17.)-.5)*grain*.045+(noise-.5)/255.;
  frag=vec4(c,1);
}
`;
