import { ACCUMULATION_CODEC, COMMON } from "./common";
import { LIGHTNING } from "./lightning";

/** Bloom, tone curve and colour grade of one point of the picture, for the lens pass and for VR. */
export const GRADE = /* glsl */ `
uniform float exposure, contrast, saturation, warmth, bloom;
uniform vec3 shadowTint, highlightTint;

// Stephen Hill's fit of the ACES reference rendering and output transforms.
// The matrices are listed column by column.
const mat3 ACES_INPUT=mat3(.59719,.07600,.02840, .35458,.90834,.13383, .04823,.01566,.83777);
const mat3 ACES_OUTPUT=mat3(1.60475,-.10208,-.00327, -.53108,1.10813,-.07276, -.07367,-.00605,1.07602);
vec3 aces(vec3 x){
  vec3 v=ACES_INPUT*x;
  vec3 a=v*(v+.0245786)-.000090537;
  vec3 b=v*(.983729*v+.4329510)+.238081;
  return clamp(ACES_OUTPUT*(a/b),0.,1.);
}
vec3 encodeSrgb(vec3 c){
  return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
}
// A bounded, luminance-only local contrast adjustment using the bloom pyramid.
// Suppress the gain on extreme edges so bright skies don't outline dark ridges.
vec3 localContrast(vec3 hdr,vec3 neighbourhood){
  const vec3 luma=vec3(.2126,.7152,.0722);
  float y=dot(hdr,luma);
  float mean=dot(neighbourhood,luma);
  float detail=(y-mean)/(.045+y+mean);
  return hdr*(1.+.42*detail*(1.-smoothstep(.24,.78,abs(detail))));
}
// Bloom: a wide, soft halo around what is brighter than the scene's white, thresholded on
// luminance so that it keeps the colour of the light instead of shifting it.
vec3 withBloom(vec3 hdr,vec3 glow){
  float glowLuma=dot(glow,vec3(.2126,.7152,.0722));
  return hdr+(glow*max(glowLuma-.52,0.)/max(glowLuma,1e-4)*.21+glow*.036)*bloom;
}
/** Scene light to display-referred sRGB. */
vec3 graded(vec3 hdr){
  hdr*=vec3(1.+warmth*.09,1.,1.-warmth*.11);
  vec3 exposed=hdr*exp2(exposure)*1.81;
  // Open the toe without lifting black. Ease into the shoulder to retain
  // texture in glowing clouds and sunlit snow.
  float brightness=dot(exposed,vec3(.2126,.7152,.0722));
  float gain=.73+.65/(1.+brightness*6.);
  vec3 c=encodeSrgb(aces(exposed*gain));
  c=mix(c,c*c*(3.-2.*c),contrast);
  float luma=dot(c,vec3(.2126,.7152,.0722));
  // Split toning: the preset's colour in the shadows and in the highlights.
  vec3 tint=mix(shadowTint,highlightTint,smoothstep(.08,.75,luma));
  c*=mix(tint,vec3(1.),smoothstep(.8,1.,luma));
  luma=dot(c,vec3(.2126,.7152,.0722));
  return max(mix(vec3(luma),c,saturation),0.);
}
`;

/**
 * Lens and grade: bloom from the HDR mip chain, screen-space light shafts
 * through open sky, white balance, ACES filmic tone curve (RRT+ODT fit in the AP1
 * gamut, so that saturated highlights roll off to white as on film), the preset's
 * shadow and highlight tints, contrast, saturation, vignette and grain.
 * Supports full-frame resolve as well as bounded-memory tiled resolve using a
 * low-res global mipmapped `guideTex` for bloom and light shafts.
 * Writes display-referred sRGB.
 */
export const FINISH = /* glsl */ `
${COMMON}
${ACCUMULATION_CODEC}
uniform sampler2D image, guideTex, blueNoiseTex;
uniform vec2 resolution, fullResolution, tileOrigin, cropScale;
uniform float sourceHeight, tilePad, guideLodShift;
uniform float grain, vignette;
uniform vec2 emitter;
uniform vec3 shaft;
out vec4 frag;
${GRADE}
${LIGHTNING}
vec3 lightShafts(vec2 uv,float noise,float guideLodBase){
  vec2 ray=emitter-uv;
  float r=cropScale.y*length(ray*vec2(fullResolution.x/fullResolution.y,1.));
  if(shaft.r<=0.||r>1.1)return vec3(0);
  float stop=min(.99,.45/max(r,.001));
  float flux=0.;
  for(int i=0;i<24;i++){
    float t=(float(i)+noise)/24.;
    vec2 p=uv+ray*(t*stop);
    if(any(greaterThan(abs(p-.5),vec2(.5))))break;
    // Blurred enough that one narrow cloud gap lights a soft fan, not a thin streak, yet a ridge notch still cuts a clear beam.
    float aperture=textureLod(guideTex,p,max(0.,guideLodBase+2.)).a;
    float base=textureLod(guideTex,p,max(0.,guideLodBase+6.)).a;
    flux+=max(0.,aperture-.8*base)*(.4+t);
  }
  return shaft*(flux/24.)*exp(-4.*r)*(1.-smoothstep(.75,1.1,r));
}

void main(){
  vec2 fullCoord=tileOrigin+gl_FragCoord.xy;
  vec2 uv=fullCoord/fullResolution;
  vec2 tileUv=tilePad>.001?(gl_FragCoord.xy+vec2(tilePad))/vec2(textureSize(image,0)):gl_FragCoord.xy/resolution;
  float lodBase=log2(max(sourceHeight/1080.,.25));
  float guideLod=lodBase-guideLodShift;
  vec4 source=textureLod(image,tileUv,0.);
  // A small optical footprint suppresses single-pixel outliers in a
  // rough reflection while preserving the energy of the glint.
  vec2 stepUV=vec2(.52)/vec2(textureSize(image,0));
  vec3 spread=accumulated(textureLod(image,tileUv+stepUV,0.).rgb)
             +accumulated(textureLod(image,tileUv-stepUV,0.).rgb)
             +accumulated(textureLod(image,tileUv+stepUV*vec2(1,-1),0.).rgb)
             +accumulated(textureLod(image,tileUv+stepUV*vec2(-1,1),0.).rgb);
  vec3 hdr=mix(accumulated(source.rgb),.25*spread,.46);
  vec3 nearGlow=accumulated(textureLod(guideTex,uv,max(0.,guideLod+2.)).rgb);
  vec3 midGlow=accumulated(textureLod(guideTex,uv,max(0.,guideLod+4.)).rgb);
  hdr=localContrast(hdr,mix(nearGlow,midGlow,.46));
  vec3 glow=nearGlow*.3+midGlow*.28
           +accumulated(textureLod(guideTex,uv,max(0.,guideLod+6.)).rgb)*.24
           +accumulated(textureLod(guideTex,uv,max(0.,guideLod+8.)).rgb)*.18;
  hdr=withBloom(hdr,glow);
  ivec2 pixel=ivec2(fullCoord);
  vec3 random=hashCell(ivec3(pixel,17),503u);
  float noise=texelFetch(blueNoiseTex,(pixel+ivec2(128.*hashCell(ivec3(pixel>>7,9),9u).xy))&127,0).r;
  hdr+=lightShafts(uv,noise,guideLod);
  hdr=withLightning(hdr,uv,guideLod);
  vec3 c=graded(hdr);
  vec2 edge=(uv-.5)*cropScale;
  c*=1.-vignette*dot(edge,edge)*1.25;
  c+=dot(random-.5,vec3(.017))*grain+(noise-.5)/255.;
  frag=vec4(c,1);
}
`;
