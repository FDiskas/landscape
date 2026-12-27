/**
 * Reads the global Earth map: elevation (km) in R, inland water (0..1) in G. The map fills the first rows of
 * `earthDemTex`, half as many as it has columns. The relief of the region around the view lies in the rows after it.
 */
export const EARTH_MAP = /* glsl */ `
/**
 * What atan(y,x) should give, to within 3 m on the ground. Direct3D's own atan is up to 75 m off and its asin 430 m,
 * which moved every coast there. So nothing that finds a place on the Earth may use those two.
 */
float preciseAngle(float y,float x){
  const float TAN_EIGHTH_PI=.41421356;
  float along=max(abs(x),abs(y)),across=min(abs(x),abs(y));
  bool isSteep=across>TAN_EIGHTH_PI*along;
  float slope=isSteep?(across-along)/(across+along):across/max(along,1e-20);
  float s2=slope*slope;
  float angle=slope+slope*s2*(-.333329491539+s2*(.199777106478+s2*(-.138776856032+s2*.0805374449538)));
  if(isSteep)angle+=PI/4.;
  if(abs(y)>abs(x))angle=PI/2.-angle;
  if(x<0.)angle=PI-angle;
  return y<0.?-angle:angle;
}

/** Latitude (x) and longitude (y) in radians. */
vec2 ecefToLatLon(vec3 ecef){return vec2(preciseAngle(ecef.y,length(ecef.xz)),preciseAngle(ecef.z,ecef.x));}

vec2 ecefToEarthUv(vec3 ecef){
  vec2 latLon=ecefToLatLon(ecef);
  return vec2(latLon.y/TAU+.5,.5-latLon.x/PI);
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
