/** Foam where the swell meets the land. Distances in metres, `Coast` from coast.ts. */
export const SURF = /* glsl */ `
struct Surf{
  float foam;     // cover of the water with foam
  float aerated;  // bubbles under the surface, which make it pale and green
  float zone;     // how far this place belongs to the surf, 0 on the open sea
};

/** Reach (m) of the surf from the edge of the land, off a cliff and off a beach. */
const vec2 SURF_REACH=vec2(42.,78.);
/** How much light the foam by the shore sends back, as a share of that of a fresh breaker at sea. */
const float SURF_WHITE=.38;

/**
 * Foam as the sea leaves it: a net of thin threads round holes of every size, that tears as it thins out. "amount" is
 * how much of the water it covers; the holes grow as that falls. Only "fresh" foam closes over them.
 */
float foamLace(vec2 xz,vec2 drift,float amount,float fresh,float fp){
  if(amount<.01)return 0.;
  vec4 broad=carriedNoise(xz,drift,.062,fp,.41);
  vec2 torn=xz+(broad.ba-.48)*.0030;
  vec4 net=carriedNoise(torn,drift,.0185,fp,.77);
  vec4 threads=carriedNoise(torn+(net.ba-.48)*.0009,drift,.0052,fp,.19);
  // The noise is high in the middle of its cells, so the threads of the net are where it is low.
  float bubbles=1.-smoothstep(.0001,.0011,fp);
  float specks=bubbles>0.?carriedNoise(torn+(threads.ba-.48)*.0005,drift,.0017,fp,.53).g:.48;
  float holes=.34*net.g+.18*broad.b+.28*threads.g+.20*mix(.48,specks,bubbles);
  float edge=mix(.31,.455,amount)+.040*fresh;
  float soft=.070+.05*smoothstep(.0002,.0035,fp);
  float cover=1.-smoothstep(edge-soft,edge+soft,holes);
  float grain=.10+1.05*threads.b+.95*(specks-.2);
  return sat(cover*grain);
}

/**
 * The surf at a place. Swell that has just broken is white, and only there. What it leaves drifts and drains as lace.
 * A collar of wash climbs and falls round every rock. "wave" and "cross" are the two wave trains here.
 */
Surf surfAt(vec2 xz,Coast c,Wave wave,Wave cross,float depth,float exposure,float fp){
  Surf s=Surf(0.,0.,0.);
  if(exposure<=.01)return s;
  float width=mix(SURF_REACH.y,SURF_REACH.x,c.hard);
  vec4 sets=carriedNoise(xz,swell.xy*.9,.41,fp,.23);
  vec4 gaps=carriedNoise(xz,swell.xy*1.4,.105,fp,.67);
  // Some stretches are beaten hard and others lie in the lee, and the edge of the surf wanders with them.
  float beaten=smoothstep(.34,.60,sets.g*.62+gaps.g*.38);
  width*=.35+1.05*beaten;
  float away=max(c.reach+(gaps.b-.48)*17.+(gaps.a-.48)*8.,0.);
  s.zone=exposure*(1.-smoothstep(width*.45,width*1.25,away));
  // Where in the passing wave this place is. Reefs and points hold parts of the front back, so it arrives in pieces.
  float phase=wave.phase+(sets.b-.48)*7.+(gaps.g-.48)*4.2+.45*sin(cross.phase);
  float age=fract(-phase/TAU);
  float fresh=exp(-age*7.)+exp(-(1.-age)*26.);
  // A breaker is long along its crest and narrow across it.
  vec2 crest=vec2(dot(xz,swell.xy)*1.7,dot(xz,vec2(-swell.y,swell.x))*.45);
  vec4 run=detailNoise(crest-vec2(cloudTime*.0009,0.),.13,.39,fp);
  float strong=smoothstep(.43,.58,run.g*.60+sets.a*.40+.12*(beaten-.5));
  float shoals=(1.-smoothstep(2.6,5.6,depth))*smoothstep(.1,.9,depth);
  float breaker=fresh*strong*shoals*beaten*(1.-smoothstep(width*.5,width,away));
  // The wash climbs a rock as the wave arrives and drains off again, so the collar breathes along its length.
  float surge=.5+.5*cos(phase+.8);
  float collarWidth=(1.+6.2*surge*surge)*(.40+1.1*beaten)*(.25+1.25*smoothstep(.34,.62,gaps.a));
  float collar=1.-smoothstep(collarWidth*.25,collarWidth,max(c.reach,0.));
  float residue=s.zone*exp(-away/(width*.52))*(.24+.56*exp(-age*2.1))*(.25+.95*beaten);
  float amount=sat(max(residue,max(breaker*.95,collar*(.62+.38*surge))));
  // Eddies gather the foam here and leave the water open there.
  amount*=mix(smoothstep(.36,.56,gaps.b*.55+gaps.a*.45),1.,.35+.5*breaker);
  // Old foam is a film one sees through. Water that breaks now is white all through.
  float dense=sat(max(breaker*1.1,collar*(.05+.70*surge*surge*smoothstep(.40,.60,gaps.g))));
  float lace=foamLace(xz,swell.xy*.8,amount,dense,fp);
  // Foam that runs out fades as a whole. Otherwise its last spots would lie on deep water like scraps of paper.
  s.foam=lace*mix(.42,.86,dense)*smoothstep(.05,.42,amount+.3*dense)*exposure;
  // Bubbles hang only where the foam has just been stirred in. A ring of them round every rock would look painted.
  s.aerated=sat(.70*breaker+(.24*collar+.34*residue)*smoothstep(.12,.75,lace+.5*(gaps.g-.3)))*exposure;
  return s;
}
`;
