/** Where shrubs, grasses and herbs grow: shared by the grid that places single plants and by the tint of far ground. */
export const PLANT_PLACES = /* glsl */ `
// ---------------------------------------------------------------- places of low plants
/** Shrub cover: feathered forest edges, hedgerows, tree-line krummholz, moor and sea scrub, and sparse bushes in dry country. */
float shrubDensity(vec2 xz,float ground,float upness,float woods){
  float bank=ground-waterAt(xz);
  float edge=sat(woods*3.4)*(1.-smoothstep(.5,.98,woods));
  float krummholz=smoothstep(treeLine-.14,treeLine-.04,ground)*(1.-smoothstep(treeLine+.06,treeLine+.18,ground));
  float level=smoothstep(.62,.80,upness);
  float dry=smoothstep(.00015,.002,bank);
  float bare=1.-smoothstep(snowLine-.1,snowLine,ground);
  vec4 near=detailNoise(xz,.075,.97,0.);
  vec4 wide=detailNoise(xz,.32,.91,0.);
  // Bushes seed themselves round older ones, so scrub stands in thickets with grass between them.
  float thicket=smoothstep(.42,.58,near.b*.62+wide.b*.38);
  float open=1.-.86*lowlandSuitability(ground,upness);
  float hollow=smoothstep(.10,.55,drainageAt(xz));
  float moor=smoothstep(.40,.66,wide.g+.16*hollow)*open;
  float riverside=.62*(1.-smoothstep(.002,.012,bank));
  // Scrub holds the slope where the salt wind lets no tree grow.
  float maritime=isOcean*(1.-smoothstep(.06,.17,bank))*smoothstep(.0012,.005,bank)*(.42+.54*thicket);
  float desert=smoothstep(.35,.7,aridity)*(1.-duneStrength)*(.05+.16*thicket);
  float cover=max(max(edge*(.30+.70*thicket),riverside),max(maritime,moor*(.03+.62*thicket)));
  cover=max(cover+krummholz*moor*.7*thicket,desert);
  return sat(cover)*level*dry*bare*sat(forest*1.4);
}

/** Share of shrubs drawn as a tint of the ground rather than modelled, at a distance from the eye. */
float shrubsAsTint(float fromEye){return smoothstep(SHRUB_RANGE*.7,SHRUB_RANGE,fromEye);}

/** The same for tufts. */
float tuftsAsTint(float fromEye){return smoothstep(TUFT_RANGE*.25,TUFT_RANGE,fromEye);}

/** Height (m) of the ramp behind a brink over which tufts close up to a sward. */
const vec2 TUFTS_BEHIND_BRINK=vec2(1.5,13.);

/**
 * Share of cells with a tuft of grass or a herb. Tufts gather where moisture does, leave gaps a few strides wide, and
 * thin out toward rock, sand, deep shade, drought and frost.
 */
float tuftDensity(vec2 xz,float ground,float upness,float woods){
  if(greenery<=0.)return 0.;
  float bank=ground-waterAt(xz);
  vec4 stand=detailNoise(xz,.061,.23,0.);
  vec4 gap=detailNoise(xz,.017,.47,0.);
  float moisture=smoothstep(.05,.5,drainageAt(xz));
  float cover=smoothstep(.29,.52,stand.g*.58+gap.g*.42+.10*moisture);
  float alpine=smoothstep(treeLine,mix(treeLine,snowLine,.8)+.05,ground);
  float humid=1.-smoothstep(.3,.78,aridity);
  cover*=mix(.16,1.,sat(humid+wetland*.75))*(1.-duneStrength*.95)*(1.-.72*alpine)*(1.-glacier*alpine);
  // Mown and grazed fields keep only some.
  cover*=1.-.30*lowlandSuitability(ground,upness);
  cover*=1.-.62*smoothstep(.2,.9,woods);
  return .92*cover*smoothstep(.0003,.0016,bank)*smoothstep(.58,.80,upness)*sat(greenery*1.7);
}
`;
