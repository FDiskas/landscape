/** Flowers, sward and grass blades. */
export const MEADOW = /* glsl */ `
/** Where flowers grow (0..1): drifts across the lowland meadows, thick in groups some metres wide. */
float flowerDrift(vec2 xz,float fp,vec4 broad,float ground){
  if(flowers<=0.)return 0.;
  float field=smoothstep(.42,.72,planarNoise(xz,.9,.53,fp).b)*smoothstep(.35,.65,broad.b);
  float lowland=1.-smoothstep(treeLine-.1,treeLine+.1,ground);
  // Blossom comes in patches some 20 to 40 metres across with bare turf between, and inside a patch in tighter groups.
  float inPatch=smoothstep(.44,.62,detailNoise(xz,.09,.51,fp).g);
  float groups=mix(.1,1.,inPatch)*(.4+.6*smoothstep(.4,.7,detailNoise(xz,.045,.53,fp).g));
  return sat(flowers*field*lowland*1.4)*groups;
}

/**
 * Share of the ground under blossom: single heads a hand across inside the drifts. They only
 * resolve up close; further out the share falls to its mean, a faint tint, never a flat patch.
 */
float flowerCover(vec2 xz,float fp,vec4 broad,float ground){
  float drift=flowerDrift(xz,fp,broad,ground);
  if(drift<=0.)return 0.;
  float heads=smoothstep(.48,.58,detailNoise(xz,.0016,.55,fp).a);
  // The heads' noise has blurred to its mean by a mip or two, so the hand-over to the mean tint happens there.
  float resolved=1.-smoothstep(.000012,.00005,fp);
  return sat(drift*2.2)*mix(.2,heads,resolved);
}

vec3 petalField(vec2 xz,float fp,vec4 broad,vec4 fine){
  float hue=detailNoise(xz,.16,.71,fp).r;
  vec3 petal=mix(FLOWER_GOLD,FLOWER_VIOLET,smoothstep(.45,.6,hue));
  return mix(petal,FLOWER_WHITE,step(.82,fine.a)*.7);
}

/**
 * Meadow structure at three scales, all from fields that already exist: patches of lush and
 * dry turf some tens of metres across (hollows hold the green), tussocks a few metres across with
 * bare soil between them (the same noise that raises them in microRelief), and the blades.
 */
struct Sward{float green;float density;float tall;float tone;float lit;};

Sward swardField(vec2 xz,float fp,float drainage,vec4 broad){
  float pasture=planarNoise(xz,7.3,.19,fp).g;
  float blotch=detailNoise(xz,.14,.05,fp).g;
  float tufts=detailNoise(xz,.012,.27,fp).g;
  float tussock=detailNoise(xz,.0065,.43,fp).g;
  // Greenery saturates instead of clamping, so a high setting still leaves dry patches.
  float lush=1.-exp(-greenery*.9);
  Sward sw;
  // Seen from afar, turf varies little: the clump-scale mottling fades out and the broad patches lose contrast.
  float far=smoothstep(.00004,.0005,fp);
  sw.green=sat(.4+lush*.4+(broad.g*.5+pasture*.5-.48)*2.*(1.-.4*far)+(blotch-.48)*2.*(1.-.55*far)+drainage*.4*(1.-.5*far)+(tufts-.48)*1.1*(1.-.9*far));
  // Two clump sizes beat against each other, so tussocks differ in size and the gaps between them in width.
  float clump=smoothstep(.1,.34,tussock*.6+(tufts-.48)*.9+(blotch-.48)*.8+.2);
  // Between tussocks the turf thins and shades but stays grass: bare earth only on the thinnest patches.
  sw.density=.38+.62*sat(clump*(.7+.3*sw.green)+.3*sw.green);
  // Gaps a metre or two wide only resolve close up; further out the sward reads as its mean, never as dark spots on a hillside.
  sw.density=mix(.85,sw.density,1.-smoothstep(.00006,.00035,fp));
  sw.tall=(.5+.85*smoothstep(.36,.68,tussock))*(.75+.5*sw.green);
  sw.tone=mix(tufts,.48,far);
  // The scale a walker reads first: tussocks half a metre to a metre across, with dark gaps between them. Each
  // crown is taller, lighter and drier than the gap around it, and drier still on knolls (low drainage), so a
  // pasture is a patchwork of crowns, not a carpet. It resolves only while a pixel is a fraction of a crown,
  // then hands over to the mean, so a far hillside never turns to spots.
  // Two crown sizes (about 0.6 m and 1 m, at unrelated scales) beat against each other, so crowns differ in size
  // and the gaps between them in width, and no crown has a twin.
  float crowns=detailNoise(xz,.0023,.53,fp).g*.62+detailNoise(xz,.00373,.57,fp).g*.38;
  float resolved=1.-smoothstep(.000015,.00012,fp);
  float crown=smoothstep(.26,.64,crowns);
  float knoll=1.-smoothstep(.05,.5,drainage);
  sw.density*=mix(1.,.42+.75*crown,resolved);
  sw.green=sat(sw.green-(crowns-.5)*.35*resolved-knoll*.18*resolved);
  sw.tone=mix(sw.tone,.3+.55*crowns,resolved*.75);
  sw.tall*=mix(1.,.5+.95*crown,resolved);
  sw.lit=mix(.5,crown,resolved);
  return sw;
}

/** Turf colour: sedge in the wet, straw on the dry, olive above the trees; tone varies per clump or blade. */
vec3 swardColour(float green,float alpine,float tone){
  vec3 lush=vec3(.056,.088,.026),dry=vec3(.15,.128,.064),high=vec3(.1,.092,.05);
  return mix(mix(dry,lush,green),high,alpine)*(.72+.56*tone)*1.12;
}

const vec3 SOIL=vec3(.056,.05,.04);

/** Mean colour of the sward: turf over bare soil between the tussocks. */
vec3 swardAlbedo(Sward sw,float alpine,vec4 fine,vec4 broad){
  vec3 turf=swardColour(sw.green,alpine,sw.tone)*(.85+.3*fine.g*broad.a);
  return mix(SOIL,turf,smoothstep(.08,.5,sw.density));
}

vec3 grassAlbedo(Sward sw,vec2 xz,float fp,float ground,float alpine,vec4 broad,vec4 fine){
  vec3 grass=swardAlbedo(sw,alpine,fine,broad);
  return mix(grass,petalField(xz,fp,broad,fine),flowerCover(xz,fp,broad,ground));
}

/** Height of the sward (km): long in lush lowland meadows and tussock crowns, short on dry or alpine ground. */
float swardHeight(vec2 xz,float ground,float drainage,Sward sw){
  float lush=detailNoise(xz,.06,.15,0.).g;
  float alpine=smoothstep(treeLine-.1,treeLine+.25,ground);
  return mix(.0002,.0009,sat(lush*.8+drainage*.6))*mix(1.,.35,alpine)*sw.tall;
}

/**
 * Marches the grass layer above a ground hit, from its top back down to the
 * soil. Blades are thin worley cells that narrow toward the tip and lean with
 * the wind; where the sward is thin (density) they thin out to bare soil.
 * Returns the height fraction of the first blade struck (x, 0: the
 * ray reached the soil), the tone of its clump (y) and a random per blade (z).
 */
vec3 grassBlades(vec3 p,vec3 rd,vec3 n,float sward,float density){
  float slant=max(dot(-rd,n),.05);
  float span=sward/slant;
  vec2 lean=(detailNoise(p.xz,.018,.11,0.).rg-.5)*2.2;
  // The blade noise tiles every BLADE_TILE_KM; a random shift per few tiles keeps the repeats from lining up as stripes.
  vec2 shift=hashCell(ivec3(ivec2(floor(p.xz/(BLADE_TILE_KM*3.)))+ivec2(1<<20),2),311u).xy*BLADE_TILE_KM;
  // Healthy turf keeps the blade density it always had; only real gaps thin out.
  float gaps=max(.75-density,0.)*.4;
  for(int i=0;i<GRASS_STEPS;i++){
    float f=1.-(float(i)+jitterGlobal)/float(GRASS_STEPS);
    vec3 q=p-rd*(span*f);
    vec2 xz=q.xz-lean*(f*f*sward);
    vec4 cells=detailNoise(xz+shift,BLADE_TILE_KM,.37,0.);
    if(cells.a>mix(.6,.84,f*f)+gaps)return vec3(max(f,.01),cells.g,fract(cells.b*53.+cells.r*17.));
  }
  return vec3(0);
}
`;
