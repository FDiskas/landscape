/**
 * Reads the global Earth map: elevation (km) in R, inland water (0..1) in G. The map fills the first rows of
 * `earthDemTex`, half as many as it has columns. The relief of the region around the view lies in the rows after it.
 */
export const EARTH_MAP = /* glsl */ `
vec2 ecefToEarthUv(vec3 ecef){
  float lat=asin(clamp(ecef.y,-1.,1.));
  float lon=atan(ecef.z,ecef.x);
  return vec2(lon/TAU+.5,.5-lat/PI);
}

vec2 earthMapSize(){
  float columns=float(textureSize(earthDemTex,0).x);
  return vec2(columns,columns*.5);
}

/** The map at a position in texels, never mixed with the rows that follow it. */
vec2 earthMapTexel(vec2 texel,vec2 size){
  texel.y=clamp(texel.y,.5,size.y-.5);
  return textureLod(earthDemTex,texel/vec2(textureSize(earthDemTex,0)),0.).rg;
}

vec2 earthMap(vec2 uv){
  vec2 size=earthMapSize();
  return earthMapTexel(uv*size,size);
}

/** Catmull-Rom sample, so that texels of 10 km and more never show as facets. */
vec2 cubicEarthMap(vec2 uv){
  vec2 size=earthMapSize();
  vec2 p=uv*size-.5;
  vec2 i=floor(p);
  vec2 f=p-i;
  vec2 f2=f*f,f3=f2*f;
  vec4 wx=vec4(-.5*f3.x+f2.x-.5*f.x,1.5*f3.x-2.5*f2.x+1.,-1.5*f3.x+2.*f2.x+.5*f.x,.5*f3.x-.5*f2.x);
  vec4 wy=vec4(-.5*f3.y+f2.y-.5*f.y,1.5*f3.y-2.5*f2.y+1.,-1.5*f3.y+2.*f2.y+.5*f.y,.5*f3.y-.5*f2.y);
  vec2 sum=vec2(0);
  for(int y=-1;y<=2;y++){
    vec2 row=vec2(0);
    for(int x=-1;x<=2;x++)row+=earthMapTexel(i+vec2(x,y)+.5,size)*wx[x+1];
    sum+=row*wy[y+1];
  }
  return vec2(sum.x,sat(sum.y));
}
`;
