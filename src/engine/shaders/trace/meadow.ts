/** Flowers, sward, lowland countryside mosaic, tufts and turf. */
export const MEADOW = /* glsl */ `
/**
 * Where flowers grow (0..1): sunny meadow patches, damp hollows and field margins shaped by light and moisture.
 * Suppressed inside dense woods; the Flowers slider scales density and variety, never stain size.
 */
float flowerDrift(vec2 xz,float fp,vec4 broad,float ground,float drainage,float woods){
  if(flowers<=0.)return 0.;
  float openLight=1.-smoothstep(.22,.62,woods);
  float lowland=1.-smoothstep(treeLine-.1,treeLine+.1,ground);
  float moistPref=.45+.55*smoothstep(.08,.52,drainage+.25*broad.b);
  float colony=smoothstep(.42,.70,detailNoise(xz,.032,.51,fp).g);
  float clumps=smoothstep(.38,.68,detailNoise(xz,.009,.53,fp).b);
  float density=1.-exp(-flowers*.85);
  return sat(density*openLight*lowland*moistPref*(.18+.82*colony)*(.35+.65*clumps));
}

/**
 * Share of the ground under blossom: plant-scale heads and tiny clusters up close.
 * Beyond plant resolution the share falls to a subtle natural meadow mean (~2.5%), never painted colour stains.
 */
float flowerCover(vec2 xz,float fp,vec4 broad,float ground,float drainage,float woods){
  float drift=flowerDrift(xz,fp,broad,ground,drainage,woods);
  if(drift<=0.)return 0.;
  float heads=smoothstep(.54,.68,detailNoise(xz,.0013,.55,fp).a);
  float cluster=smoothstep(.44,.66,detailNoise(xz,.0055,.49,fp).g);
  float resolved=1.-smoothstep(.000018,.00009,fp);
  float nearBlossom=heads*(.45+.55*cluster)*min(flowers,1.8)*.58;
  float farMean=.022*min(flowers,1.6);
  return sat(drift*mix(farMean,nearBlossom,resolved));
}

/** Natural wildflower palette at plant-colony scale: mostly meadow white daisies and buttercup gold, muted rose-clover and rare blue accents. */
vec3 petalField(vec2 xz,float fp,vec4 fine){
  vec4 mixN=detailNoise(xz,.0085,.71,fp);
  vec4 micro=detailNoise(xz,.0022,.39,fp);
  float pick=fract(mixN.r*.75+micro.g*.45+fine.a*.25);
  float variety=smoothstep(.25,1.4,flowers);
  vec3 petal=mix(FLOWER_WHITE,FLOWER_GOLD,smoothstep(.42,.62,pick));
  float clover=smoothstep(.76-.10*variety,.86-.06*variety,mixN.b)*smoothstep(.45,.75,micro.r);
  petal=mix(petal,FLOWER_CLOVER,clover*.65);
  float blue=smoothstep(.88-.05*variety,.95-.03*variety,micro.a)*variety;
  return mix(petal,FLOWER_BLUE,blue*.55);
}

/** Lush (+) and dry (-) country, a kilometre or two across. The sward and the tufts on it share these, so that both turn together. */
float dampCountry(vec2 xz,float fp){return detailNoise(xz,1.9,.43,fp).g*.5+detailNoise(xz,2.4,.19,fp).g*.5-.48;}

/**
 * Meadow structure at three scales, all from fields that already exist: patches of lush and
 * dry turf some tens of metres across (hollows hold the green), tussocks a few metres across with
 * bare soil between them (the same noise that raises them in microRelief), and the blades.
 */
struct Sward{float green;float density;float tall;float tone;float lit;};

Sward swardField(vec2 xz,float fp,float drainage){
  float blotch=detailNoise(xz,.14,.05,fp).g;
  float tufts=detailNoise(xz,.012,.27,fp).g;
  float tussock=detailNoise(xz,.0065,.43,fp).g;
  // Greenery saturates gently so natural dry rises and moisture gradients always survive.
  float lush=1.-exp(-greenery*.72);
  Sward sw;
  float far=smoothstep(.00004,.0006,fp);
  sw.green=sat(.28+lush*.46+dampCountry(xz,fp)*1.5*(1.-.3*far)+(blotch-.48)*1.4*(1.-.5*far)+drainage*.52*(1.-.3*far)+(tufts-.48)*.95*(1.-.85*far));
  float clump=smoothstep(.12,.38,tussock*.6+(tufts-.48)*.85+(blotch-.48)*.75+.2);
  sw.density=.62+.38*sat(clump*(.7+.3*sw.green)+.3*sw.green);
  sw.density=mix(.88,sw.density,1.-smoothstep(.00006,.00035,fp));
  sw.tall=(.5+.85*smoothstep(.36,.68,tussock))*(.75+.5*sw.green);
  sw.tone=mix(tufts,.48,far);
  float crowns=detailNoise(xz,.0023,.53,fp).g*.62+detailNoise(xz,.00373,.57,fp).g*.38;
  float resolved=1.-smoothstep(.000015,.00012,fp);
  float crown=smoothstep(.26,.64,crowns);
  float knoll=1.-smoothstep(.05,.5,drainage);
  sw.density*=mix(1.,.70+.38*crown,resolved);
  sw.green=sat(sw.green-(crowns-.5)*.32*resolved-knoll*.12);
  sw.tone=mix(sw.tone,.32+.52*crowns,resolved*.72);
  sw.tall*=mix(1.,.5+.9*crown,resolved);
  sw.lit=mix(.5,crown,resolved);
  return sw;
}

/** Physically balanced natural turf colour: olive-meadow lush, warm straw dry, upland olive; never neon. */
vec3 swardColour(float green,float alpine,float tone){
  vec3 lush=vec3(.058,.069,.034),dry=vec3(.128,.112,.064),high=vec3(.090,.083,.050);
  return mix(mix(dry,lush,green),high,alpine)*(.76+.48*tone);
}

const vec3 SOIL=vec3(.088,.072,.050);

/** Mean colour of the sward: turf over bare soil between the tussocks. */
vec3 swardAlbedo(Sward sw,float alpine,vec4 fine,vec4 broad){
  vec3 turf=swardColour(sw.green,alpine,sw.tone)*(.86+.28*fine.g*broad.a);
  return mix(SOIL,turf,smoothstep(.08,.5,sw.density));
}

vec3 grassAlbedo(Sward sw,vec2 xz,float fp,float ground,float drainage,float woods,float alpine,vec4 broad,vec4 fine){
  vec3 grass=swardAlbedo(sw,alpine,fine,broad);
  return mix(grass,petalField(xz,fp,fine),flowerCover(xz,fp,broad,ground,drainage,woods));
}

/**
 * Lowland countryside land-cover mosaic: crops, ripening grain, plowed fallow loam, hay meadows,
 * grazed pasture, riparian sedge along drainage lines, rural tracks, and hedgerow verges.
 * Returns rgb albedo and alpha = share of turf (0 on bare fallow/roads, 1 on turf/crops).
 */
vec4 lowlandLandCover(FieldParcel parcel,Sward sw,vec2 xz,float fp,float ground,float drainage,float convex,float woods,float alpine,vec4 broad,vec4 fine){
  vec3 wildGrass=grassAlbedo(sw,xz,fp,ground,drainage,woods,alpine,broad,fine);
  if(parcel.suitability<=.005)return vec4(wildGrass,1.);

  // Moisture, soil fertility, and subtle micro-variation inside every parcel so no field is a flat polygon.
  float wet=sat(drainage*1.35-convex*.65);
  float dryRise=sat(convex*1.25-drainage*.6);
  float interior=detailNoise(xz,.18,.31,fp).g*.6+fine.g*.4;
  float greenScale=sat(greenery*.62);

  float cropGrowth=.85+.32*detailNoise(xz,.027,parcel.id.z,fp).b;

  // Choose land-use class per parcel (rich countryside mosaic modulated by district character and Greenery slider).
  float role=fract(parcel.id.x+parcel.districtMix*.25);
  float fallowCut=mix(.24,.12,greenScale);
  float grainCut=fallowCut+mix(.36,.24,greenScale);
  float hayCut=grainCut+.20;
  float cropCut=hayCut+.18;

  vec3 fieldCol;
  float blades=1.;
  float flowerBoost=1.;

  if(role<fallowCut){
    // Plowed / fallow loam soil: warm earthy brown-ochre (stays rich brown even under cool blue cloud shadows).
    vec3 dryLoam=vec3(.168,.120,.068);
    vec3 dampLoam=vec3(.088,.064,.038);
    fieldCol=mix(dryLoam,dampLoam,sat(wet*.85+parcel.id.y*.28))*(.84+.32*interior)*cropGrowth;
    blades=0.;
    flowerBoost=0.;
  }else if(role<grainCut){
    // Ripening cereal / harvested wheat & hay stubble: warm golden-ochre and dry straw contrasting with green pastures.
    vec3 ripeWheat=vec3(.232,.186,.082);
    vec3 paleStubble=vec3(.174,.156,.074);
    fieldCol=mix(paleStubble,ripeWheat,sat(parcel.id.y*.85+dryRise*.35-.20*greenScale))*(.88+.24*interior)*cropGrowth;
    blades=.72;
    flowerBoost=.12;
  }else if(role<hayCut){
    // Hay meadow / clover: sunlit yellow-olive meadow with moisture hollows and plant-scale wildflowers.
    vec3 hay=mix(vec3(.098,.116,.050),vec3(.136,.136,.064),parcel.id.y);
    fieldCol=mix(hay,vec3(.062,.086,.038),wet*.58)*(.86+.28*interior);
    blades=1.;
    flowerBoost=1.45;
  }else if(role<cropCut){
    // Young green crop (winter wheat / rye / clover): deeper muted blue-olive green.
    vec3 youngCrop=mix(vec3(.044,.072,.034),vec3(.062,.088,.040),parcel.id.y);
    fieldCol=mix(youngCrop,vec3(.084,.094,.048),dryRise*.45)*(.88+.24*interior)*cropGrowth;
    blades=.9;
    flowerBoost=.18;
  }else{
    // Grazed pasture: natural mottled sward following hollows and dry rises.
    vec3 pasture=swardAlbedo(sw,alpine,fine,broad);
    fieldCol=mix(pasture,pasture*vec3(1.12,1.05,.90),dryRise*.52);
    blades=1.;
    flowerBoost=.95;
  }

  // Natural field-margin grass verge and wildflower border along edges.
  float verge=1.-smoothstep(.003,.011,parcel.edgeKm);
  vec3 vergeCol=mix(vec3(.078,.094,.044),vec3(.112,.108,.058),dryRise)*(.85+.3*fine.g);
  fieldCol=mix(fieldCol,vergeCol,verge*.75);
  blades=mix(blades,1.,verge);
  flowerBoost=mix(flowerBoost,1.5,verge*.8);

  // Wet riparian meadow / sedge corridor along real drainage lines and stream hollows.
  vec3 sedgeCol=mix(vec3(.048,.070,.032),vec3(.068,.082,.038),interior);
  fieldCol=mix(fieldCol,sedgeCol,parcel.riparian*.78);
  blades=mix(blades,1.,parcel.riparian);
  flowerBoost=mix(flowerBoost,1.15,parcel.riparian*.6);

  // Plant-scale wildflowers in meadows, pastures, and sunny verges (never on fallow earth).
  if(flowerBoost>.05){
    float fCov=flowerCover(xz,fp,broad,ground,drainage,woods)*flowerBoost;
    fieldCol=mix(fieldCol,petalField(xz,fp,fine),sat(fCov));
  }

  // Rural gravel / earth farm track along selected district boundaries (breaks across wet draws).
  float track=(1.-smoothstep(.0016,.0038,parcel.roadKm))*(1.-parcel.riparian*.85)*(1.-smoothstep(.3,.7,woods));
  vec3 gravelTrack=mix(vec3(.155,.142,.118),vec3(.118,.108,.088),fine.g)*(.88+.24*interior);
  fieldCol=mix(fieldCol,gravelTrack,track*.88);
  blades*=1.-track*.95;

  // Hedgerow ground base: darker scrub shadow and leaf litter under field-edge bushes and tree lines.
  vec3 hedgeBase=vec3(.036,.050,.024)*(.8+.4*fine.g);
  fieldCol=mix(fieldCol,hedgeBase,parcel.hedge*.55*sat(forest*1.2));

  float cultivated=parcel.suitability*(1.-.85*woods)*(.29+.48*interior);
  cultivated*=smoothstep(.002,.021,parcel.edgeKm)*(1.-.62*parcel.riparian);
  vec3 blended=mix(wildGrass,fieldCol,cultivated);
  float blendedBlades=mix(1.,blades,cultivated);
  return vec4(blended,blendedBlades);
}

/** Colour of a grass tuft at its place in the meadow: patches of one species and moisture, each tuft a little off. */
vec3 tuftColour(vec2 xz,float fp,float tone,float freshness,float alpine){
  vec4 patches=detailNoise(xz,.14,.05,fp);
  vec4 species=detailNoise(xz,.043,.71,fp);
  float moist=drainageAt(xz);
  float green=sat(.20+.50*(1.-exp(-greenery*.72))+dampCountry(xz,fp)*1.5+(patches.g-.48)*1.2-(species.b-.48)*.9+moist*.45+(tone-.5)*.55);
  vec3 blade=swardColour(green,alpine,tone);
  // Last year's blades are straw at the tip and brown at the foot.
  vec3 straw=mix(vec3(.070,.055,.034),vec3(.172,.142,.084),freshness);
  float dead=smoothstep(.62,.25,green)*.75+.14*smoothstep(.55,1.,freshness)*(1.-green);
  return mix(blade*mix(.55,1.15,freshness),straw,sat(dead));
}

/** Seed heads (tone below one half) or blossom. Blossom keeps to drifts of one kind, with a stray of another. */
vec3 headColour(vec2 xz,float fp,float tone){
  if(tone<.5)return mix(vec3(.185,.148,.090),vec3(.150,.104,.080),smoothstep(.1,.4,tone));
  vec4 drift=detailNoise(xz,.036,.13,fp);
  float pick=drift.g+(tone-.75)*.36;
  vec3 petals=mix(FLOWER_GOLD,FLOWER_POPPY,smoothstep(.50,.54,pick));
  petals=mix(petals,FLOWER_WHITE,smoothstep(.45,.42,pick));
  petals=mix(petals,FLOWER_CLOVER,smoothstep(.38,.35,pick));
  return mix(petals,FLOWER_BLUE,smoothstep(.62,.65,pick));
}

/**
 * The low sward between the tall tufts, at a point of the ground: cushions of short grass a hand to a stride across.
 * "leaf" is the share of leaves over litter, "crown" how high in its cushion the point lies, "tilt" the lean of its side.
 */
struct Turf{float leaf;float crown;vec2 tilt;float tone;};
const int TURF_SCALES=2;
/** Spacing (km) of the cushions. */
const vec2 TURF_CELL=vec2(.00031,.00013);

/** The cushions stand closer the better the ground holds grass. Where soil runs out, the last ones stand alone. */
Turf turfAt(vec2 xz,float fp,float holds){
  Turf turf=Turf(0.,0.,vec2(0),.5);
  float unseen=0.;
  for(int scale=0;scale<TURF_SCALES;scale++){
    float cellKm=TURF_CELL[scale];
    float seen=1.-smoothstep(.10,.42,fp/cellKm);
    if(scale==0)unseen=1.-seen;
    if(seen<=0.)break;
    vec2 q=xz/cellKm+(detailNoise(xz,cellKm*7.,.37,fp).gb-.48)*1.7;
    vec2 home=floor(q);
    for(int k=0;k<9;k++){
      vec2 cell=home+vec2(k%3-1,k/3-1);
      vec3 r=hashCell(ivec3(ivec2(cell)+ivec2(1<<20),23+scale),331u);
      if(r.z>holds*.62)continue;
      vec2 away=q-cell-r.xy;
      float size=mix(.38,.92,fract(r.z*37.))*mix(.55,1.,holds);
      float turn=atan(away.y,away.x);
      // Blades fan out from the root, so the rim is a fringe.
      float fringe=1.+.13*sin(turn*5.+r.x*40.)+.12*sin(turn*13.+r.y*60.);
      float d=length(away)/(size*fringe);
      if(d>=1.)continue;
      float crown=(1.-d*d)*mix(.55,1.,r.x)*(scale==0?1.:.72)*seen;
      if(crown<=turf.crown)continue;
      float blades=.5+.5*sin(turn*29.+r.y*50.+length(away)*9.);
      turf.crown=crown;
      turf.leaf=smoothstep(1.,.86,d)*seen;
      turf.tilt=away/size*seen*.85;
      turf.tone=fract(r.z*71.+r.x)*.8+.2*mix(.5,blades,1.-smoothstep(.0000025,.000011,fp));
    }
  }
  turf.leaf=mix(turf.leaf,holds*.60,unseen);
  turf.crown=mix(turf.crown,.36*holds,unseen);
  return turf;
}

/** Mean colour of the dry blades and seed heads that tufts hold over the sward, and their share of what is seen. */
const vec4 STANDING_STRAW=vec4(.104,.084,.050,.38);

/** Dead blades, soil and small stones between the tufts. */
vec3 litterColour(vec2 xz,float fp,float dryness){
  vec4 mat=detailNoise(xz,.0013,.61,fp);
  vec4 bed=detailNoise(xz,.0083,.33,fp);
  vec3 litter=mix(SOIL*.78,mix(vec3(.090,.076,.049),vec3(.140,.118,.076),dryness),smoothstep(.36,.60,bed.g*.55+mat.g*.45));
  float stones=smoothstep(.60,.66,mat.b*.7+bed.b*.3)*(1.-smoothstep(.0001,.0005,fp));
  return mix(litter*(.62+.80*mat.a),vec3(.175,.165,.145)*(.7+.6*mat.g),stones*.7);
}
`;
