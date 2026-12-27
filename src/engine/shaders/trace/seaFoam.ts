/** The pattern of foam that lies on the sea. Where it lies, and how much, waves.ts tells. */
export const SEA_FOAM = /* glsl */ `
/** Cover of foam from which it is white all through, and how much of the light old and fresh foam send back. */
const vec2 DENSE_FOAM=vec2(.62,.98);
/** Cover of the old foam that a gale leaves in streaks between the breakers. */
const float STREAKED_FOAM=.50;
const vec2 FOAM_WHITE=vec2(.34,.52);

/**
 * Foam as the sea leaves it: a net of thin threads round holes of every size, that tears as it thins out. "amount" is
 * how much of the water it covers; the holes grow as that falls. Only "fresh" foam closes over them. "parcel" (km) is
 * where the water rests that carries it, so the net moves with the water and never slides over it.
 */
float foamLace(vec2 parcel,float amount,float fresh,float fp){
  if(amount<.01)return 0.;
  vec4 broad=detailNoise(parcel,.062,.41,fp);
  vec2 torn=parcel+(broad.ba-.48)*.0030;
  vec4 net=detailNoise(torn,.0185,.77,fp);
  vec4 threads=detailNoise(torn+(net.ba-.48)*.0009,.0052,.19,fp);
  // The noise is high in the middle of its cells, so the threads of the net are where it is low.
  float bubbles=1.-smoothstep(.0001,.0011,fp);
  float specks=bubbles>0.?detailNoise(torn+(threads.ba-.48)*.0005,.0017,.53,fp).g:.48;
  float holes=.34*net.g+.18*broad.b+.28*threads.g+.20*mix(.48,specks,bubbles);
  float edge=mix(.31,.455,amount)+.085*fresh;
  float soft=.070+.05*smoothstep(.0002,.0035,fp);
  float cover=1.-smoothstep(edge-soft,edge+soft,holes);
  float grain=mix(.10+1.05*threads.b+.95*(specks-.2),.66+.85*(threads.b-.3)+.45*(specks-.48),fresh);
  // Foam that runs out fades as a whole. Otherwise its last spots would lie on the water like scraps of paper.
  return sat(cover*grain)*smoothstep(.02,.30,amount);
}

/** Share of the foam that the wind leaves at a place: it combs old foam into streaks along its way. */
float windStreaks(vec2 parcel,float fp){
  vec2 along=vec2(dot(parcel,swell.xy),dot(parcel,vec2(-swell.y,swell.x)));
  vec4 bend=detailNoise(parcel,.083,.17,fp);
  along.y+=(bend.g-.48)*.011;
  float broad=detailNoise(along*vec2(.13,1.),.031,.36,fp).b,fine=detailNoise(along*vec2(.16,1.),.0098,.69,fp).b;
  return smoothstep(.36,.62,broad*.6+fine*.4);
}
`;
