/** Hillside structure and the shading of a terrain hit. */
export const TERRAIN_SHADING = /* glsl */ `
// ---------------------------------------------------------------- hillside structure
/** Share of a noise feature that a pixel footprint still resolves: all of it until a pixel spans a twentieth of the tile, none past a fifth. */
float resolvedAt(float fp,float tile){return 1.-smoothstep(tile*.05,tile*.2,fp);}

/** Slope (d height / d xz) of one octave of ground relief with the given tile (km) and strength, at the pixel's own scale. */
vec2 reliefSlope(vec2 xz,float tile,float layer,float fp,float strength){
  float e=max(tile/VOLUME_TEXELS,fp);
  float h0=detailNoise(xz,tile,layer,fp).g;
  float hx=detailNoise(xz+vec2(e,0),tile,layer,fp).g;
  float hz=detailNoise(xz+vec2(0,e),tile,layer,fp).g;
  return vec2(hx-h0,hz-h0)/e*tile*strength*resolvedAt(fp,tile);
}

/** What the middle scale adds to a hillside: lushness (+) or dryness (-), exposed rock, cavity shade and relief slope. */
struct Hillside{float lush;float rock;float cavity;vec2 slope;};

/**
 * The middle scale, 15 to 300 m, which neither the baked normals nor the sward noise (6 m
 * tussocks, gone by 400 m) reach, so that hills read as smooth painted forms. Form decides where things
 * go (hollows and drains are lush, ribs and shoulders dry and stony); noise only breaks that up into
 * patches. Each scale fades with the pixel footprint to its mean, so nothing shimmers or repeats.
 */
Hillside hillside(vec2 xz,float fp,float upness,float convex,float drainage,bool relief,vec2 fall){
  vec4 broadPatch=detailNoise(xz,.55,.47,fp);
  vec4 pocket=detailNoise(xz,.11,.65,fp);
  float resolvedPockets=resolvedAt(fp,.11);
  float hollow=sat(drainage*1.5-convex*.8);
  float rib=sat(convex*1.1+(1.-upness)*1.2-.2);
  // Gentle plains still have wet hollows, dry rises and subtle micro-undulations; hills amplify them.
  float hilly=1.-smoothstep(.9,.985,upness);
  float noisy=.38+.62*hilly;
  Hillside h;
  h.lush=(hollow-rib*.9)*.34+((broadPatch.g-.47)*.75+(pocket.g-.47)*.40*resolvedPockets)*noisy;
  h.rock=sat(rib*.8+((broadPatch.b-.5)*.9+(pocket.g-.5)*.7*resolvedPockets)*(.2+.8*hilly)-.25);
  h.cavity=(pocket.g-.47)*resolvedPockets*(.25+.75*hilly);
  h.slope=vec2(0);
  if(relief){
    h.slope=(reliefSlope(xz,.45,.53,fp,.09)+reliefSlope(xz,.11,.59,fp,.065)+reliefSlope(xz,.028,.69,fp,.045))*(.28+.46*hilly)*(1.-.75*(1.-smoothstep(.58,.84,upness)));
    // Ribs follow the fall line. Project the gradient, since rotating world
    // coordinates by a varying normal would stretch the texture around bends.
    h.slope-=fall*dot(h.slope,fall)*.51*hilly;
  }
  return h;
}

/**
 * The floor under trees: a mat of rust-brown needles over dark humus, cushions of moss and bilberry where a little light
 * gets through (more so where the woods are thin), and a scatter of twigs and cones.
 */
vec3 forestFloor(vec2 xz,float fp,vec4 fine,float woods){
  vec4 duff=detailNoise(xz,.0035,.83,fp);
  vec4 patches=detailNoise(xz,.035,.29,fp);
  vec3 needles=mix(vec3(.034,.024,.017),vec3(.085,.056,.034),smoothstep(.3,.75,duff.g*.6+fine.r*.4));
  vec3 humus=vec3(.024,.02,.016);
  vec3 floor=mix(needles,humus,smoothstep(.55,.8,patches.r)*.8);
  float lit=1.-smoothstep(.4,1.,woods);
  float moss=smoothstep(.5-.12*lit,.72,patches.g*.65+fine.g*.35);
  floor=mix(floor,mix(vec3(.026,.05,.014),vec3(.04,.062,.02),duff.b),moss*(.45+.4*lit));
  float bilberry=smoothstep(.62,.78,patches.b)*smoothstep(.5,.8,duff.a)*lit;
  floor=mix(floor,vec3(.034,.058,.018),bilberry*.8);
  vec4 litterFleck=detailNoise(xz,.0011,.57,fp);
  float twigs=smoothstep(.7,.8,litterFleck.b*.6+litterFleck.g*.4)*(1.-moss*.6);
  floor*=.8+.4*litterFleck.r;
  return mix(floor,vec3(.11,.082,.054),twigs*.6);
}

/** How much paler the stones of an apron are than the rock they broke from. */
const float SCREE_PALE=.70,SCREE_GREY=.40;
/** Reach (km) uphill within which a wall drops its stones on the slope below. */
const vec3 SCREE_REACH=vec3(.10,.24,.46);

/** Reach (km) over which a mountain side is judged as a whole, and the mip of the heightfield that matches it. */
const float SIDE_KM=.19;
const int SIDE_MIP=2;

/** Rise of the mountain side as a whole (d height / d xz), pointing uphill. */
vec2 sideRise(vec2 xz){
  float level=float(SIDE_MIP);
  vec2 e=vec2(SIDE_KM,0.);
  return vec2(textureLod(heightTex,(xz+e.xy)/tileSize,level).r-textureLod(heightTex,(xz-e.xy)/tileSize,level).r,
              textureLod(heightTex,(xz+e.yx)/tileSize,level).r-textureLod(heightTex,(xz-e.yx)/tileSize,level).r)/(2.*SIDE_KM);
}

/** Scree (0..1): stones lie below a wall, on any ground close to it and further out where the slope keeps them rolling. */
float screeBelowWalls(vec2 xz,vec3 baked,vec2 side,float ground,float fray){
  float steep=length(side);
  if(steep<.12||baked.y<.60)return 0.;
  vec2 uphill=side/steep;
  vec3 rise=vec3(baseHeight(xz+uphill*SCREE_REACH.x),baseHeight(xz+uphill*SCREE_REACH.y),baseHeight(xz+uphill*SCREE_REACH.z))-ground;
  vec3 wall=vec3(rise.x,rise.y-rise.x,rise.z-rise.y)/vec3(SCREE_REACH.x,SCREE_REACH.y-SCREE_REACH.x,SCREE_REACH.z-SCREE_REACH.y);
  wall=smoothstep(vec3(.95),vec3(1.45),wall+fray);
  wall.z*=1.-smoothstep(.89,.95,baked.y);
  return max(wall.x,max(wall.y,wall.z))*smoothstep(.68,.79,baked.y);
}

/** Snow stays lower on the shaded side of a range and higher on the sunny one, by this much (km). */
const float SNOW_ASPECT_KM=.20;
/** Mip of the heightfield (750 m) that says how high the mountain is on which a point lies. */
const int MASSIF_MIP=4;

/**
 * Snow cover (0..1). It falls by the height of the mountain, not of each tooth on it, so the line runs level round a
 * massif. From there the shape of the ground decides: gullies and hollows fill, walls stay bare, ridges are blown
 * clean. Only the broad drift uses noise, at a scale that neither rock nor turf shares.
 */
float snowAt(vec2 xz,float ground,vec3 baked,float upness,float gully,float hollow,float drift){
  if(snow<=0.)return 0.;
  float mountainHeight=cubicSampleLod(heightTex,xz/tileSize,MASSIF_MIP).r;
  float sunny=-baked.z*sign(earthUp.y);
  float depth=mix(mountainHeight,ground,.52)-snowLine-SNOW_ASPECT_KM*sunny+(drift-.48)*.42+gully*.10+hollow*.12;
  float lies=smoothstep(-.20,.10,depth);
  if(lies<=0.)return 0.;
  // Deep snow clings to steeper ground than a dusting does, and couloirs hold it between the walls.
  float holds=upness+.05*smoothstep(0.,.8,depth)+.13*max(gully,0.)-.05*max(-gully,0.)+.05*hollow;
  return smoothstep(.30,.62,lies*smoothstep(.53,.70,holds))*snow;
}

/** What covers the ground by the sea. */
struct CoastCover{float bare;float beach;float wet;float earth;vec3 earthColour;};

/** How much of their colour rock and sand keep while they are soaked. */
const vec3 SOAKED_ROCK=vec3(.16,.17,.18);
/** Height (m) over the sea that the waves of this coast keep wet. */
float waveReach(){return .45+.62*min(swell.w+.5*chop.w,6.);}

/**
 * Turf thins out toward the brink, where wind, salt and falls keep the ground open, and holds nowhere on a face. The
 * rock stays wet as high as the waves and their spray reach, higher on the points than in the coves.
 */
CoastCover coastCover(vec2 xz,Coast coast,vec3 baked,float fp,vec4 fine){
  CoastCover c=CoastCover(0.,0.,0.,0.,vec3(0));
  if(coast.share<=0.)return c;
  float upness=baked.y;
  vec4 tufts=detailNoise(xz,.031,.43,fp);
  vec4 patches=detailNoise(xz,.12,.71,fp);
  vec4 clumps=detailNoise(xz,.0088,.27,fp);
  // Behind the brink the turf first breaks into islands, then into single clumps with bare soil between them.
  float shelter=smoothstep(4.,34.,coast.inland+(patches.g-.48)*46.+(tufts.g-.48)*17.);
  float ragged=(tufts.b-.48)*1.25+(clumps.g-.48)*1.15+(clumps.b-.48)*.55;
  float turf=smoothstep(-.10,.26,shelter*1.25-.42+ragged*(1.-.7*shelter));
  float level=smoothstep(.60,.90,upness+(tufts.b-.48)*.34+(clumps.b-.48)*.26);
  c.bare=coast.share*(1.-turf*level);
  c.beach=coast.share*(1.-smoothstep(.22,.52,coast.hard+(tufts.g-.48)*.5))*(1.-smoothstep(1.4,3.8,coast.ground+(patches.g-.48)*5.))*smoothstep(.74,.90,upness);
  // Every wave soaks the rock as high as it runs up, higher where it runs straight at the face.
  float reached=waveReach()*(.62+.55*sat(.35-dot(baked.xz,swell.xy)))*(.72+.62*patches.b)+(tufts.b-.48)*1.3+(fine.a-.48)*.9;
  float soaked=1.-smoothstep(reached*.72,max(reached,.3)*1.12,coast.ground);
  // Splashes leave stains above that, which dry between the waves.
  float stained=(1.-smoothstep(reached,reached*2.1+.4,coast.ground))*smoothstep(.50,.62,tufts.g*.5+fine.g*.3+clumps.g*.2);
  c.wet=coast.share*max(soaked,.72*stained);
  // On the brink lie thin soil, dead stalks and low mats of plants that stand the salt.
  c.earth=coast.share*level*smoothstep(4.,9.,coast.ground+(tufts.a-.48)*6.)*(1.-c.beach);
  vec3 soil=mix(vec3(.082,.070,.054),vec3(.150,.134,.108),tufts.g*.5+clumps.b*.5)*(.72+.58*fine.a);
  vec3 mats=mix(vec3(.056,.056,.032),vec3(.095,.064,.038),smoothstep(.40,.62,patches.a));
  // Mats are small and end sharply. Blurred, they would look like paint on the rock.
  c.earthColour=mix(soil,mats*(.55+.9*clumps.a),smoothstep(.55,.60,clumps.g*.62+tufts.b*.38));
  c.earthColour=mix(c.earthColour,litterColour(xz,fp,.85),.55);
  return c;
}

/** Spacing (m) of the joints that cross the beds of the rock by the sea, along two headings (radians). */
const int JOINT_SETS=2;
const vec2 JOINT_SET[2]=vec2[2](vec2(7.3,.62),vec2(4.1,2.05));

/** How open the joints of one set are at a point (0..1). Each has its own place, runs on through a few beds only, and most are closed. */
float openJoint(vec3 m,vec2 joints,float bed,float fp){
  vec2 heading=vec2(cos(joints.y),sin(joints.y));
  float along=(dot(m.xz,heading)+m.y*.24)/joints.x;
  float home=floor(along+.5),open=0.;
  vec3 r=hashCell(ivec3(int(home),int(floor(bed*.37+home*.61)),int(joints.x)),709u);
  float width=.012+.045*r.z*r.z;
  float gap=abs(along-home-(r.x-.5)*.7);
  float seen=1.-smoothstep(.02,.10,fp*1000./joints.x);
  return seen*(1.-smoothstep(width*.3,width+fp*1000./joints.x,gap))*smoothstep(.58,.95,r.y);
}

/** Sizes (m) of the pieces into which that rock breaks (x), and how far their faces lean (y). */
const int BREAK_SCALES=2;
const vec2 BROKEN[2]=vec2[2](vec2(3.3,.95),vec2(.95,.80));

/**
 * Lean of the flat faces that broken rock shows. Neighbours differ only in how they catch the light: a line round each
 * would turn the cliff into crackle. Some stretches are massive and hardly show their pieces.
 */
vec3 brokenFaces(vec3 p,vec4 bend,vec4 grit,float fp){
  vec3 lean=vec3(0);
  for(int scale=0;scale<BREAK_SCALES;scale++){
    float size=BROKEN[scale].x;
    float seen=1.-smoothstep(.12,.5,fp*1000./size);
    seen*=.35+.65*smoothstep(.36,.54,(scale==0?bend.g:bend.a)*.7+grit.b*.3);
    if(seen<=0.)continue;
    vec3 m=p*1000.+(bend.gba-.48)*size*1.9+(grit.gba-.48)*size*.55;
    m.y+=(BED_DIP.x*m.x+BED_DIP.y*m.z)*.001;
    m/=size*vec3(1.,.62,.86);
    vec3 home=floor(m),seed=vec3(.5);
    float near=9.;
    for(int k=0;k<27;k++){
      vec3 cell=home+vec3(k%3-1,(k/3)%3-1,k/9-1);
      vec3 r=hashCell(ivec3(cell),709u+uint(scale));
      vec3 d=abs(m-cell-.1-.8*r);
      float far=mix(length(d),max(d.x,max(d.y,d.z))*1.25,.55);
      if(far<near){near=far;seed=r;}
    }
    lean+=(fract(seed.yzx*5.7)-.5)*seen*BROKEN[scale].y;
  }
  return lean;
}

/** The rock by the sea in its beds: lean of the face (xyz), and tone (w), dark in the seams between beds and in open joints. */
vec4 beddedRock(vec3 p,vec3 n,float fp){
  vec2 q=p.xz+waveOffset+COAST_SEAT;
  vec4 bite=detailNoise(q,.23,.57,fp);
  vec4 bend=solidNoise(p,.029,fp);
  vec4 grit=solidNoise(p,.0061,fp);
  vec4 cut=vec4((solidNoise(p,.0013,fp).gba-.48)*.95+(grit.gba-.48)*.55+brokenFaces(p,bend,grit,fp),1.);
  float level=bedLevel(q,(p.y-waterLevel)*1000.,bite)+(bend.b-.48)*1.1+(grit.g-.48)*.14;
  // Only faces show their beds, and nowhere all of them: they fade along the cliff where the rock is massive.
  float face=smoothstep(.12,.5,1.-n.y);
  float thickness=BED_METRES.y;
  for(int i=0;i<3;i++){
    float seen=1.-smoothstep(.12,.45,fp*1000./thickness);
    if(seen<=0.)break;
    float at=level/thickness,bed=floor(at),within=at-bed;
    vec3 r=hashCell(ivec3(int(bed),i,43),727u);
    float shown=face*seen*smoothstep(.40,.62,(i==0?bend.g:i==1?bend.a:grit.b)*.7+r.x*.32);
    float seam=1.-smoothstep(0.,.10+.12*r.y+fp*1000./thickness,within);
    // A seam opens here and closes further on. Drawn whole, it would run round the cliff like a pencil line.
    seam*=smoothstep(.44,.66,(i==0?grit.g:bend.g)*.45+bend.a*.55);
    cut.w*=1.+shown*((r.z-.5)*.30-.26*seam);
    // The top of a bed catches the sky, and the seam below the next one leans into the shade.
    cut.y+=shown*(.34*smoothstep(.72,1.,within)-.42*seam);
    thickness*=.37;
  }
  vec3 metres=p*1000.+(bend.gba-.48)*2.6;
  for(int i=0;i<JOINT_SETS;i++)cut.w*=1.-.46*face*openJoint(metres,JOINT_SET[i],level/BED_METRES.x,fp);
  return cut;
}

/** Heights (m) over a sea without waves up to which weed, then barnacles, then black lichen hold on rock that the tide wets. */
const vec3 TIDE_ZONES=vec3(.55,1.25,2.3);
/** Depth (m) by which the light for weed has fallen to a third. */
const float WEED_LIGHT_M=6.5;

/** Where rock stands in those zones: waves that run up higher stretch them. */
float tideHeight(float height){return height>0.?height/(1.+.24*min(swell.w,6.)):height;}

/** What grows on rock by the sea, above and below the water alike. */
struct SeaGrowth{float weed;float green;vec3 colour;};

/**
 * Brown wrack and kelp cover the rock from the tide line down, as far as light reaches, with green weed where the water is
 * thin and pink crusts where rock stays bare. "height" is in metres over the sea.
 */
SeaGrowth seaGrowth(vec3 p,float height,float level,float fp){
  vec4 broad=solidNoise(p,.083,fp);
  vec4 stands=solidNoise(p,.0147,fp);
  vec4 tufts=solidNoise(p,.0038,fp);
  vec4 fine=solidNoise(p,.00083,fp);
  float edge=tideHeight(height)+(stands.b-.48)*1.5+(tufts.g-.48)*.7;
  float lit=exp(min(edge,0.)/WEED_LIGHT_M);
  float rooted=smoothstep(.55-.09*lit,.67-.09*lit,broad.g*.44+broad.b*.16+stands.b*.22+tufts.b*.12+fine.g*.06);
  SeaGrowth g;
  g.weed=(1.-smoothstep(TIDE_ZONES.x-.45,TIDE_ZONES.x+.25,edge))*rooted;
  g.green=.8*smoothstep(-1.9,-.1,edge)*(1.-smoothstep(TIDE_ZONES.x-.2,TIDE_ZONES.x+.35,edge))
    *smoothstep(.51,.68,broad.b*.5+stands.a*.3+tufts.a*.2)*smoothstep(.45,.85,level);
  vec3 brown=mix(vec3(.052,.034,.016),vec3(.215,.130,.036),smoothstep(.30,.66,tufts.a*.45+fine.b*.55));
  vec3 olive=mix(vec3(.040,.042,.018),vec3(.150,.138,.042),fine.b);
  g.colour=mix(brown,olive,smoothstep(.40,.60,broad.a*.7+stands.a*.3-(height+3.)*.03));
  g.colour=mix(g.colour,mix(vec3(.050,.072,.018),vec3(.125,.165,.040),smoothstep(.3,.65,fine.g)),g.green);
  g.weed=max(g.weed,g.green*.85);
  return g;
}

/** Rock by the sea: washed pale above the spray, then a band of black lichen, one of barnacles, and weed from the tide line down. */
vec3 coastRock(vec3 rock,vec3 p,float height,float level,float tone,float fp){
  vec4 stains=solidNoise(p,.019,fp);
  vec4 grain=solidNoise(p,.0046,fp);
  vec4 breaks=solidNoise(p,.047,fp);
  vec3 washed=mix(vec3(dot(rock,vec3(.33))),rock,.50)*vec3(1.10,1.09,1.05)*(.34+.80*stains.g+.55*(breaks.a-.2)+.40*(grain.b-.48));
  // Up close the rock is pitted, and its pits are dark.
  vec4 pits=solidNoise(p,.00117,fp);
  washed*=tone*(.62+.52*pits.g+.30*(pits.a-.2));
  float edge=tideHeight(height)+(stains.b-.48)*1.9+(grain.g-.48)*.6;
  float lichen=smoothstep(TIDE_ZONES.y-.2,TIDE_ZONES.y+.3,edge)*(1.-smoothstep(TIDE_ZONES.z-.5,TIDE_ZONES.z+.5,edge));
  washed*=mix(vec3(1.),vec3(.55,.55,.56),lichen*smoothstep(.40,.60,breaks.g*.6+grain.g*.4));
  float barnacles=smoothstep(TIDE_ZONES.x-.1,TIDE_ZONES.x+.2,edge)*(1.-smoothstep(TIDE_ZONES.y-.2,TIDE_ZONES.y+.2,edge))*smoothstep(.42,.58,grain.a*.6+stains.a*.4);
  washed=mix(washed,vec3(.27,.255,.225)*(.6+.8*grain.g),barnacles*.6);
  // Under the tide line crusts of pink and ochre algae tint what is bare.
  float crusted=(1.-smoothstep(-.3,.3,edge))*exp(min(height,0.)/14.);
  vec3 crust=mix(vec3(.150,.088,.080),vec3(.165,.122,.060),smoothstep(.40,.56,breaks.b*.6+stains.a*.4));
  washed=mix(washed,crust*(.45+1.15*grain.b),crusted*smoothstep(.36,.60,stains.g*.5+grain.a*.5)*.7);
  SeaGrowth growth=seaGrowth(p,height,level,fp);
  return mix(washed,growth.colour,growth.weed*.92);
}

/** How far cushions of turf differ in kind, how pale the palest and the darkest are, and how steep their sides look. */
const float TURF_KINDS=.38,TURF_LEAN=.30;
const vec2 PALEST_TURF=vec2(1.20,.84);

/** Shades a terrain hit; plants are what the march probed there (noPlants() when it did not). */
vec3 shadeTerrain(vec3 p,vec3 rd,float footprintDistance,bool detailed,PlantProbe plants,out Reflection ray){
  ray=noReflection();
  float plantShade=plants.shade;
  vec2 xz=p.xz;
  vec4 s=surfaceAt(xz);
  vec3 baked=bakedNormal(s);
  float ao=s.z,convex=s.w;
  float fp=footprintDistance*pixelAngle;
  vec2 hf=plainGroundSample(xz,footprintDistance);
  Coast coast=noCoast(0.);
  coast.reach=-1e4;
  if(isOcean>.5&&footprintDistance<COAST_RANGE.y){
    coast=coastAt(xz,hf,fp);
    hf.x=mix(hf.x,hf.y+coast.ground*.001,coastFade(footprintDistance));
    coast.share*=coastFade(footprintDistance);
  }
  float ground=hf.x,drainage=drainageAt(xz);
  vec3 nBase=groundNormal(xz,footprintDistance,fp,baked);
  float fade=detailed?detailFade(footprintDistance):0.;
  float cFade=detailed?canopyFade(footprintDistance):0.;
  float woods=forestDensity(xz,ground,baked.y);
  // Where the models thin out, crowns drawn from the same grid take over. "crowned" is the share of the woods that they are.
  float crowned=detailed?farCrownShare(fp):0.;
  if(!plants.struck&&cFade<1.&&woods>.02&&jitterGlobal<crowned){
    // Below this share the models are left out altogether.
    FarCrown crown=farCrown(p,rd,nBase,standAt(xz,ground,woods,convex),cFade<.06?0.:cFade);
    if(crown.before>=0.){
      p-=rd*crown.before;
      strikeFarCrown(crown,p,fp,plants);
    }
  }
  if(plants.struck)return shadeVegetation(p,rd,Plot(ground,baked,0.),woods,plants);
  vec3 n=fade>0.?terrainNormal(xz,footprintDistance,nBase,ground):nBase;
  vec4 broad=detailNoise(xz,1.9,.43,fp);
  vec4 fine=detailNoise(xz,.21,.77,fp);
  float rel=ground-hf.y;
  // Shore bands are measured along the ground, not up the bank: a metre of rise is a few metres of beach on a steep bank
  // and dozens on a flat one, so by height alone the band shrank to a hairline. shoreRel is the height a 7 degree bank
  // would have at the same distance from the water.
  float bankRise=sqrt(max(1.-nBase.y*nBase.y,0.))/max(nBase.y,.2);
  float shoreRel=max(0.,p.y-hf.y)*SHORE_BANK/max(bankRise,.04);
  // Middle-scale relief catches the low sun where the baked normals are smooth; none under water.
  Hillside hill=hillside(xz,fp,nBase.y,convex,drainage,detailed,normalize(nBase.xz+vec2(1e-4)));
  float aboveWater=smoothstep(0.,.004,rel);
  Gullies gully=gulliesAt(xz,baked,rel,fp,GULLY_OCTAVES,gulliesLeft(p,baked.y,fp));
  vec2 uphill=sideRise(xz);
  float talus=screeBelowWalls(xz,baked,uphill,ground,(fine.g-.48)*.35)*aboveWater*(1.-duneStrength);
  // The sea wears its cliffs faster than rain can cut them.
  gully.slope*=1.-.75*coast.share;
  gully.carved*=1.-.60*coast.share;
  // Loose stones fill the gullies. Only faint streaks run down an apron.
  gully.slope*=1.-.80*talus;
  gully.carved*=1.-.72*talus;
  vec2 relief=(hill.slope*(1.-.6*talus)+gully.slope)*n.y*aboveWater;
  n=normalize(vec3(n.x-relief.x,n.y,n.z-relief.y));
  float carved=clamp(gully.carved,-1.,1.);
  // A gully sees less of the sky than the ribs beside it.
  ao*=1.-.42*max(carved,0.)+.10*max(-carved,0.);

  // Grass holds on gentle and concave ground, broken by rock where the slope steepens.
  // How well the slope keeps soil. Smooth ground gives one clean line between rock and turf, so the edge is broken at
  // every scale: broad patches, stands of turf a few tens of metres across (in 3D, so a face does not stretch them)
  // and tufts clinging in the pockets.
  float patchy=(broad.r-.55)*.16+(fine.b-.5)*.08-hill.rock*.1
    +(solidNoise(p,.06,fp).g-.5)*.18+(solidNoise(p,.012,fp).b-.5)*.22+(solidNoise(p,.0035,fp).a-.5)*.14;
  float highRock=smoothstep(treeLine-.08,treeLine+.65,ground);
  // On a mountain side the slope decides, and noise only frays the edge: no turf is painted on a face in patches.
  float mountainSide=smoothstep(.12,.38,1.-baked.y);
  // Soil needs a real bench or basin, not a step a few texels wide.
  float side=inversesqrt(1.+dot(uphill,uphill));
  mountainSide=max(mountainSide,smoothstep(.12,.38,1.-side));
  float hold=mix(mix(nBase.y,side,.55*mountainSide),n.y,mix(.32,.05,mountainSide))+patchy*mix(1.,.34,mountainSide)+drainage*.14-convex*.10-highRock*.26+carved*mix(.05,.015,mountainSide)
    -mountainSide*(.05+.05*bedding)-talus*.32;
  float humid=1.-smoothstep(.3,.78,aridity);
  float grassCover=smoothstep(.68,.8,hold)*smoothstep(0.,.003,rel)*sat(humid+wetland*.75);
  // Scree collects in hollows below steep faces, and as a ragged apron where the face gives way to turf.
  float hollow=sat(-convex*1.5+(fine.r-.5)*.4);
  float apron=smoothstep(.5,.6,hold)*(1.-smoothstep(.66,.78,hold));
  float scree=max(smoothstep(.55,.72,nBase.y)*(1.-smoothstep(.86,.95,nBase.y))*smoothstep(.1,.5,hollow)*(1.-grassCover),
    apron*smoothstep(.35,.7,fine.g*.7+(fine.a-.5)*.4+.35)*.55);
  // Broken rock runs down the gullies in tongues and lies there until the slope is too steep to hold it.
  float chute=smoothstep(.02,.5,carved+(fine.g-.48)*.5)*smoothstep(.50,.66,nBase.y)*(1.-smoothstep(.86,.95,nBase.y));
  scree=max(scree*(1.-.6*mountainSide),chute*.45*(1.-grassCover))*(1.-duneStrength*.9);
  scree=max(scree,talus*(1.-grassCover));
  // The beach wanders: wider in coves, pinched off at points, its edge ragged at the scale of a few strides.
  float shoreWide=detailNoise(xz,.07,.61,fp).g-.48,shoreFine=detailNoise(xz,.012,.35,fp).b-.48;
  float alluvium=smoothstep(.22,.7,drainage)*smoothstep(.85,.99,nBase.y);
  float strand=clamp(.47+shoreWide*.94+shoreFine*.42+(fine.g-.48)*1.6,0.,1.);
  float gravelBar=max(isOcean,alluvium*smoothstep(.25,1.3,suspendedLoad*dischargeScale));
  // Exposed bars have a low bank angle. On steeper cut banks the
  // vegetation and dark soil run right down to the moving channel.
  float scarp=smoothstep(.024,.135,bankRise);
  float exposed=mix(1.-.91*scarp,.8,isOcean)*(1.-coast.share);
  float beachEdge=.00019+exposed*((.003+.005*gravelBar)*strand*strand+.001*gravelBar);
  beachEdge*=1.+.66*smoothstep(.48,.69,broad.g);
  beachEdge*=1.-.55*smoothstep(.12,.28,bankRise);
  // Steep banks get a strip of gravel too, only narrower.
  float sand=(1.-smoothstep(beachEdge*.5,beachEdge,shoreRel+shoreFine*.0009))*smoothstep(.45,.82,nBase.y);
  sand*=(.48+.52*strand)*(.29+.71*exposed);
  float bar=gravelBar*(1.-isOcean)*smoothstep(.88,.995,nBase.y)*exposed;
  float inset=rel+shoreWide*.0021+shoreFine*.0012+(fine.b-.47)*.009;
  bar*=smoothstep(.26,.64,fine.g*.65+broad.g*.35);
  sand=max(sand,bar*(1.-smoothstep(.0008,.0043,inset)));
  float shoreWet=(1.-smoothstep(.00005,.00027+strand*.00081,shoreRel))*(1.-coast.share);
  float verge=smoothstep(.0003,.0021,rel+shoreWide*.0023+shoreFine*.0012);
  float vegetation=smoothstep(-.003,.003,rel+(fine.g-.47)*.018+shoreWide*.005);
  grassCover=max(grassCover,max(alluvium*verge,vegetation*scarp*(1.-smoothstep(.0,.004,rel)))*(1.-sand)*sat(humid+wetland*.75));
  CoastCover shore=coastCover(xz,coast,nBase,fp,fine);
  grassCover*=1.-shore.bare;
  // Turf ends in stands, then in clumps. A smooth edge would look airbrushed.
  float frayed=(detailNoise(xz,.0125,.87,fp).g-.48)*1.5+(detailNoise(xz,.0036,.93,fp).b-.48)*1.2;
  float frayWidth=mix(.17,.5,smoothstep(.0006,.006,fp));
  grassCover=mix(smoothstep(.5-frayWidth,.5+frayWidth,grassCover+frayed*(1.-abs(grassCover*2.-1.))),grassCover,smoothstep(.002,.012,fp));
  sand=max(sand*(1.-coast.share),shore.beach);
  float snowCover=snowAt(xz,ground,baked,mix(baked.y,n.y,.22),carved,clamp(drainage*.8-convex*.7,-1.,1.),detailNoise(xz,5.3,.19,fp).g);

  float frozen=frozenBanks*snow*(1.-smoothstep(.015,.09,rel))*smoothstep(.58,.88,nBase.y);
  snowCover=max(snowCover,frozen);
  // Boulders sit embedded in the ground with a soil/scree collar around their base, never on flat lawns.
  float near=fade>0.?nearFade(footprintDistance):0.;
  vec2 stone=near>0.?boulderField(xz,boulderDensity(xz,ground,baked.y)):vec2(0);
  float boulder=smoothstep(.00008,.00024,stone.x)*near*(1.-duneStrength*.95);
  float slab=fade*smoothstep(.0001,.0011,channelRock(xz,ground,fp));
  boulder=max(boulder,slab);
  sand*=1.-boulder;
  float boulderCollar=smoothstep(.00001,.00014,stone.x)*(1.-boulder)*near*(1.-duneStrength*.95);
  grassCover*=1.-boulder;
  scree*=1.-boulder;

  float sandMantle=aridity>.05?sat(smoothstep(.62,.92,nBase.y)*aridity+duneStrength*.95):0.;
  float rockiness=max((1.-grassCover*.8)*(1.-snowCover*.6)*(1.-sand)*(1.-.75*talus),boulder)*(1.-sandMantle*.78);
  vec4 bump=rockiness>.01?rockBump(p,n,fp):vec4(n,0.);
  // Nothing grows or gathers on the rock by the sea to fill its cracks.
  float fresh=1.+.8*coast.share;
  n=normalize(mix(n,bump.xyz,rockiness*fresh*(1.-.85*snowCover)));
  vec4 jointed=vec4(0.,0.,0.,1.);
  if(coast.share>.01&&rockiness>.01){
    jointed=beddedRock(p,nBase,fp);
    float stony=rockiness*coast.share*smoothstep(.04,.30,1.-nBase.y);
    n=normalize(n+jointed.xyz*stony);
  }
  // Snow evens out the ground under it: its surface follows the slope, with a trace of the gullies.
  n=normalize(mix(n,normalize(vec3(nBase.x-gully.slope.x*.22,nBase.y,nBase.z-gully.slope.y*.22)),.88*snowCover));
  vec2 beds=rockBeds(xz,ground,fp);
  vec3 rock=rockAlbedo(p,fp,drainage,beds,carved)*rockSeries(p,ground,fp)*clamp(1.+bump.w*.95*fresh,.42,1.15);
  // The riser of each bed is shaded by the overhang of the one above.
  rock*=mix(.97,1.,smoothstep(0.,.25,beds.x));
  rock=mix(rock,rock*(.75+.5*stone.y),boulder);
  // Spray and sand scour the rock by the sea, so it carries no crusts.
  if(detailed)rock=mix(weatheredRock(rock,p,n,drainage),rock,coast.share);
  // Arid deserts warm exposed strata and mantle gentle slopes with wind-rippled desert sand.
  if(aridity>.05){
    float ripple=detailNoise(xz*vec2(1.,3.5),.018,.53,fp).g;
    vec3 duneCol=desertSand*(.86+.26*fine.g+.10*(ripple-.5));
    // Sedimentary red-rock banding in canyons (Grand Canyon) contrasts warm ochre and terracotta layers.
    float bandTone=.97+.55*(beds.y-.5)+.22*(fine.g-.48);
    vec3 canyonRock=mix(rock,desertSand*bandTone*.92,aridity*.72);
    rock=mix(canyonRock,duneCol,sandMantle);
  }
  rock=mix(rock,coastRock(rock,p,coast.ground,nBase.y,jointed.w,fp),coast.share);
  vec3 gravel=SCREE*rockTint*(.8+.4*fine.g)*(.75+.5*solidNoise(p,.003,fp).g);
  // Talus under a face is weathered and lichened, darker than fresh gravel.
  gravel*=mix(1.,.5,apron*(1.-talus));
  // The stones of an apron come from the wall above and are as pale as its fresh breaks. They sort into streaks.
  float streaks=.86+.28*smoothstep(.3,.7,fine.g*.6+hill.cavity+.24)-.12*carved;
  vec3 stones=ROCK_LIGHT*mix(rockTint,vec3(dot(rockTint,vec3(.3333))),SCREE_GREY);
  gravel=mix(gravel,stones*SCREE_PALE*streaks,talus);

  vec3 albedo=mix(rock,gravel,scree*(1.-coast.share));
  albedo=mix(albedo,shore.earthColour,shore.earth*(1.-grassCover));
  // Contact shadow: the ground a plant stands on is dark right under it, the soft hit of its sun shadow aside.
  if(isPlantSurface(plants.hit)){
    // The dark spot is as wide as the plant is large.
    float spot=plants.hit.y>=MAT_GRASS?.00009:plants.hit.y==MAT_SHRUB?.0005:.0022;
    ao*=1.-.62*(1.-smoothstep(0.,spot,plants.hit.x));
  }
  float understorey=sat(woods*1.6);
  float swardShade=1.;
  if(grassCover>0.){
    float alpine=smoothstep(treeLine-.05,treeLine+.3,ground);
    Sward sward=swardField(xz,fp,drainage);
    sward.green=sat(sward.green+hill.lush);
    FieldParcel parcel=sampleFieldParcel(xz,ground,nBase.y,drainage,fp);
    vec4 landSurf=lowlandLandCover(parcel,sward,xz,fp,ground,drainage,convex,woods,alpine,broad,fine);
    vec3 grass=landSurf.rgb;
    float floodplain=isOcean*(1.-smoothstep(.008,.045,rel))*humid*(1.-coast.share);
    if(floodplain>.01){
      vec4 marsh=detailNoise(xz+.031*(fine.bg-.49),.17,.23,fp);
      float tussock=smoothstep(.31,.67,marsh.g*.55+fine.g*.29+broad.a*.16);
      vec3 sedge=mix(vec3(.055,.078,.018),vec3(.15,.168,.044),tussock);
      grass=mix(grass,sedge*(.47+1.18*marsh.a),.79*floodplain);
    }
    // Blend earthy soil and tufted moss around the foot of geological boulders so they sit embedded in the ground.
    if(boulderCollar>.01){
      grass=mix(grass,mix(SOIL,vec3(.052,.064,.034),fine.g*.5),boulderCollar*.82);
    }
    ao*=mix(1.,(.65+.35*sward.density)*(1.+hill.cavity*.55),grassCover);
    vec3 floorCol=understorey>0.?forestFloor(xz,fp,fine,woods):grass;
    float turfShare=landSurf.a*(1.-.8*understorey);
    // The cushions are laid out in plan, so on a steep face they would hang down it as bars.
    Turf turf=turfAt(xz,fp,sat(grassCover*mix(.62,1.,sward.density))*smoothstep(.60,.80,nBase.y));
    // Between the tufts lie litter and soil. The leaves lean, darken toward the root and pale toward the tip.
    vec3 litter=litterColour(xz,fp,1.-sward.green);
    // Wild ground wears the colours of the tufts that stand on it, fields keep their own.
    vec3 wild=tuftColour(xz,fp,mix(.5,turf.tone,TURF_KINDS),.86,alpine);
    vec3 tufted=mix(grass,wild,.8*(1.-parcel.suitability))*mix(PALEST_TURF.y,PALEST_TURF.x,turf.tone);
    tufted=mix(tufted,STANDING_STRAW.rgb,STANDING_STRAW.a*tuftsAsTint(length(xz-eye.xz))*(1.-.7*alpine)*(1.-.75*sward.green)*turfShare);
    grass=mix(tufted,mix(litter,tufted,turf.leaf),turfShare);
    grass=mix(grass,floorCol,understorey*.9);
    swardShade=mix(1.,mix(.60,1.12,smoothstep(0.,.6,turf.crown)),turfShare);
    // Up close the cushions are blades and small leaves, not moss.
    // Read finer than the pixel, or the filter of the noise would smear them to paint. The samples of a picture average them.
    vec4 blades=detailNoise(xz,.00021,.19,fp*.4),sprigs=detailNoise(xz,.00067,.41,fp*.4);
    // A blade stands before a dark gap, with nothing between the two.
    float standing=smoothstep(.40,.56,blades.g*.55+sprigs.b*.45);
    grass*=mix(1.,mix(.48,1.42,standing)*(1.+(sprigs.g-.48)*.7),turfShare*(1.-smoothstep(.0002,.0011,fp)));
    vec2 ruffled=turf.tilt*TURF_LEAN+((blades.ba-.48)*1.3+(sprigs.ga-.48)*.5);
    n=normalize(n+vec3(ruffled.x,0.,ruffled.y)*turf.leaf*turfShare);
    // Shrubs too far to model feather forest edges and hedgerows into scrub instead of a hard dark strip.
    // Each bush still is a dark spot with a lit side, until a pixel holds several.
    if(detailed){
      float tinted=shrubsAsTint(length(xz-eye.xz));
      float scrub=tinted>0.?shrubDensity(xz,ground,baked.y,woods)*tinted:0.;
      if(scrub>.01){
        vec4 bushes=detailNoise(xz,.0118,.21,fp);
        float crowns=bushes.g*.6+bushes.b*.4;
        float bush=mix(scrub*.72,smoothstep(.62-.30*scrub,.70-.30*scrub,crowns),resolvedAt(fp,.0118));
        grass=mix(grass,scrubColour(xz,fp,bushes.a,.42)*(.72+.5*smoothstep(.45,.75,crowns)),bush*.92);
        ao*=1.-.30*bush;
      }
    }
    // Up close cushions and bare soil share the ground, with a hard edge between them.
    float clumped=mix(max(turf.leaf,smoothstep(.45,.95,grassCover)),grassCover,smoothstep(.00007,.0003,fp));
    // At its rim the turf ends blade by blade.
    clumped*=mix(1.,mix(smoothstep(.2,.7,standing),1.,smoothstep(.35,.9,grassCover)),1.-smoothstep(.00007,.0003,fp));
    grassCover*=mix(1.,clumped/max(grassCover,.02),step(.001,grassCover));
    grassCover=sat(grassCover);
    albedo=mix(albedo,grass,grassCover);
  }
  // Wetlands, riparian oases and coastal mangroves stay richer and damper near water level.
  if(wetland>.05){
    float lowWet=(1.-smoothstep(.005,.09,max(rel,0.)))*smoothstep(.75,.95,nBase.y)*wetland;
    albedo=mix(albedo,vec3(.032,.056,.024)*(.75+.5*fine.g),lowWet*.65);
  }
  if(sand>.01){
    vec4 grain=detailNoise(xz,.0016,.71,fp);
    // Sand on gentle banks, dark wet shingle where the bank is steep.
    vec3 beach=mix(vec3(.15,.14,.125)*(.7+.6*grain.g),vec3(.27,.245,.2)*(.88+.24*grain.b),smoothstep(.62,.9,nBase.y));
    // Pebbles where the beach is coarse, bright sand elsewhere.
    float coarse=smoothstep(-.06,.1,shoreWide+shoreFine*.5)*smoothstep(.0004,.0012,shoreRel);
    float pebble=smoothstep(.62,.74,grain.a)*coarse;
    beach=mix(beach,vec3(.15,.14,.125)*(.55+.9*grain.g),pebble);
    vec4 shoal=detailNoise(xz+.006*(fine.ba-.48),.043,.16,fp);
    beach=mix(beach,vec3(.232,.211,.167)*(.39+.92*shoal.g+.46*shoal.a),bar);
    // The strand line: dark wrack along a contour of the tide, and now and then a bleached log.
    float tide=exp(-pow(abs(shoreRel-.0015-shoreWide*.004)/.00045,2.));
    float wrack=tide*(1.-smoothstep(0.,.03,abs(detailNoise(xz*vec2(1.,2.3),.02,.77,fp).g-.5)));
    beach=mix(beach,vec3(.11,.09,.065),wrack*.5);
    float driftwood=tide*(1.-smoothstep(0.,.012,abs(detailNoise(xz*vec2(1.,3.),.035,.83,fp).g-.52)))
      *smoothstep(.55,.66,detailNoise(xz,.14,.87,fp).b);
    beach=mix(beach,vec3(.26,.23,.19)*(.8+.4*grain.g),driftwood);
    // Wet sand is dark and slick.
    beach*=mix(vec3(.66,.62,.56),vec3(.88,.76,.61),isOcean);
    beach*=mix(1.,.68,shoreWet)*mix(vec3(1.),vec3(1.,.93,.85),shoreWet);
    albedo=mix(albedo,beach,sand);
  }
  // A damp patch follows the ground cover and the porous gravel.
  // Avoid darkening every bank again after shading the wet sand.
  float lapped=p.y-hf.y;
  float splash=1.-smoothstep(.0,.0013,lapped+.0032*shoreWide+.0018*shoreFine);
  albedo*=mix(1.,.79,splash*(1.-sand)*(1.-grassCover));
  albedo*=mix(vec3(1.),SOAKED_ROCK,shore.wet*(1.-.45*shore.beach));
  float bankIce=frozenBanks*(1.-smoothstep(.0005,.006,lapped+.002*shoreFine));
  snowCover=max(snowCover,bankIce);
  albedo*=mix(1.,swardShade,grassCover);

  vec3 needles=foliageColour(SPRUCE,fine.g);
  // Where tree crowns cover only a few pixels, retain the understory
  // and shadowed canopy texture between individual trees.
  float groveFloor=smoothstep(.00016,.00106,fp)*smoothstep(.1,.71,woods);
  // Stones that still move keep an apron open. The woods begin where it runs out.
  float distantWoods=woods*(1.-cFade*(1.-.89*groveFloor))*(1.-.92*talus)*(1.-crowned);
  vec3 woodsColour=needles;
  float woodsAo=.82;
  if(distantWoods>.01){
    // Footprint-filtered directional crown relief + clumped species stands (spruce, larch, broadleaf).
    float altitude=smoothstep(.38,1.,cameraAltitudeKm);
    float crownTile=.052;
    vec2 crownPos=xz+.006*(fine.gb-.48);
    float crownResolve=resolvedAt(fp,crownTile);
    vec4 crowns=detailNoise(crownPos,crownTile,.5,fp*.52);
    vec4 subCrowns=detailNoise(crownPos,.031,.31,fp*.4);
    float crownHeight=crowns.b*.64+subCrowns.g*.36;
    float clump=mix(.56,smoothstep(.28,.65,crownHeight),crownResolve*(1.-.29*altitude));

    // One directional offset tap along sunDir.xz estimates sun-facing crown tops vs leeward self-shadowing.
    float sunRelief=0.;
    vec2 sunHoriz=sunDir.xz/max(length(sunDir.xz),.15);
    float tapKm=.0075;
    if(crownResolve>.02){
      float crownSun=detailNoise(crownPos+sunHoriz*tapKm,crownTile,.5,fp*.4).b*.64+subCrowns.g*.36;
      sunRelief=clamp((crownHeight-crownSun)*3.4,-.65,.85)*crownResolve*smoothstep(.02,.22,sunDir.y);
      if(detailed){
        vec2 orthoHoriz=vec2(-sunHoriz.y,sunHoriz.x);
        float crownOrtho=detailNoise(crownPos+orthoHoriz*tapKm,crownTile,.5,fp).b;
        vec2 canopySlope=(sunHoriz*(crownSun-crownHeight)+orthoHoriz*(crownOrtho-crowns.b))*(1.45*crownResolve*distantWoods);
        n=normalize(vec3(n.x-canopySlope.x*n.y,n.y,n.z-canopySlope.y*n.y));
      }
    }

    // Coherent species patches: broadleaf in moist lower hollows, spruce on mid slopes, larch groups higher up.
    vec4 standPatch=detailNoise(xz,.31,.71,fp);
    float bShare=broadleafShare(ground);
    float moistPocket=sat(drainage*1.4-convex*.5+.25);
    float broadleafGroup=sat(bShare*smoothstep(.24,.72,standPatch.g*.72+moistPocket*.28));
    float highElev=smoothstep(treeLine-.50,treeLine-.06,ground);
    float larchGroup=smoothstep(.46,.78,standPatch.b+.24*highElev)*(1.-broadleafGroup*.82)*(.28+.72*highElev);
    vec3 coniferCol=foliageColour(SPRUCE,crowns.r);
    vec3 broadCol=foliageColour(BROADLEAF,crowns.g);
    vec3 larchCol=foliageColour(LARCH,standPatch.r);
    woodsColour=mix(coniferCol,broadCol,broadleafGroup);
    woodsColour=mix(woodsColour,larchCol,larchGroup*.72);
    // Feathered young-tree/scrub rim along forest edges so edges never read as a dark wall.
    float edgeRim=smoothstep(.04,.35,distantWoods)*(1.-smoothstep(.35,.78,distantWoods));
    woodsColour=mix(woodsColour,vec3(.062,.082,.034),edgeRim*.42);
    float openings=smoothstep(.27,.64,broad.b*.35+fine.g*.65);
    woodsColour*=(.54+.83*clump)*(1.+sunRelief*.49)*standTint(xz)*mix(.72,1.32,openings);
    vec3 canopyTint=mix(vec3(.91,.97,.86),vec3(1.41,1.32,.82),openings);
    woodsColour*=mix(vec3(1.),canopyTint,.52*altitude);
    woodsAo*=mix(.90,.74+.42*clump+sunRelief*.16,crownResolve);
  }
  albedo=mix(albedo,woodsColour,distantWoods);
  ao*=mix(1.,woodsAo,distantWoods);
  // Light pools between the trunks: the floor under the crowns is darker, and cooler, since only the sky's blue reaches it.
  float floorShade=understorey*(1.-distantWoods)*(1.+.14*cFade);
  float occlusion=ao*mix(1.,FLOOR_SHADE,floorShade)*(1.-.5*crowned*(1.-cFade)*woods);
  // Snow thins to a dirty edge; permanent glaciers keep a crisp pale-blue firn tint above snow line.
  float thin=1.-smoothstep(.35,.95,snowCover);
  vec3 baseSnow=mix(vec3(.8,.84,.9),vec3(.68,.81,.96),glacier*smoothstep(snowLine,snowLine+.6,ground));
  vec3 snowColour=mix(baseSnow,mix(albedo*1.4,vec3(.42,.4,.36),.5),thin*(.5+.5*fine.g));
  snowColour*=clamp(1.+hill.cavity*.37+convex*.06,.84,1.08);
  albedo=mix(albedo,snowColour,snowCover*(1.-distantWoods*.7));

  float cover=cloudShadow(p);
  float ridgeShade=ridgeLight(xz,fp);
  float sunVis=sunShadow(ridgeShade)*cover;
  // At the edge of a shadow the last light has crossed the most air, so blue fades first.
  vec3 penumbra=pow(vec3(max(ridgeShade,.001)),vec3(0.,.2,.5));
  vec3 sky=overcastSky(cover)*mix(vec3(1.),vec3(.9,1.,.96),floorShade);
  sky=lowSunSky(sky);
  // A low cloud deck spreads the horizon light over the exposed floodplain.
  float skyView=cloudSunDiffusion*smoothstep(.62,1.,nBase.y)*sat(ao);
  sky+=horizon*(.38*skyView)*(1.-.7*floorShade);

  // The baked shadow is coarser than a tree; crowns shade each other and the ground below.
  sunVis*=plantShade;
  // Little sun falls between the crowns of distant woods.
  float amongCrowns=crowned*(1.-cFade)*woods;
  sunVis*=1.-.80*amongCrowns;
  float ndl=max(dot(n,sunDir),0.);
  // Snow is translucent: light wraps past the terminator, so it softens instead of cutting off.
  float snowSeen=snowCover*(1.-distantWoods*.7);
  float wrapped=sat((dot(n,sunDir)+.4)/1.4);
  // Blades let the light through, so a cushion of grass has no hard dark side as a stone has.
  float diffuse=mix(mix(ndl,wrapped*.80,.75*grassCover*(1.-distantWoods)),wrapped,snowSeen);
  // With the sun low the sky is bright all round and the lit horizon fills the shade, warmer on the sunward side.
  float lowSun=1.-smoothstep(.04,.45,sunDir.y);
  vec3 sunward=normalize(vec3(sunDir.x,0.,sunDir.z)+vec3(1e-4,0.,0.));
  float facing=sat(dot(n,sunward)*.5+.5);
  // The sky is not one colour: slopes facing up see the zenith, vertical ones the bright horizon,
  // so a slope in shade keeps a pale fill instead of going dark. Steep faces also catch light
  // thrown back from sunlit ground below.
  float sideways=1.-n.y*n.y;
  vec3 light=sunColor*penumbra*diffuse*sunVis*(1.-.24*lowSun)
    +sky*occlusion*(.62+.6*n.y)*(1.+.3*lowSun)
    +bounce*occlusion*(.6-.4*n.y)
    +sunColor*occlusion*max(sunDir.y,0.)*sideways*.016
    +horizon*occlusion*sideways*(.03+.13*lowSun)*(.45+.55*facing);
  float backlit=pow(sat(dot(rd,sunDir)),4.)*sunVis;
  // Diffuse light scattered from the upper canopy into the lower leaves.
  light+=sunColor*max(.0,sunDir.y)*cover*groveFloor*.085*(1.-plantShade);
  vec3 color=albedo*light+albedo*sunColor*backlit*grassCover*.35*(1.-snowCover);
  // Light that enters snow and scatters out: red is absorbed first, so it comes back blue-white,
  // and it fills the shade side of drifts and the rims of sunlit peaks.
  float scatterIn=sat(dot(n,sunDir)*.5+.55);
  color+=albedo*snowSeen*(sunColor*vec3(.3,.58,1.)*sunVis*.16*scatterIn*(1.-.5*ndl)
    +skyLight*vec3(.55,.85,1.)*occlusion*.12);
  vec3 hv=normalize(sunDir-rd);
  // Glitter: the specular lobe breaks into crystals that catch the sun one by one.
  float glint=smoothstep(.55,.9,solidNoise(p,.0035,fp).g);
  color+=sunColor*sunVis*snowCover*pow(max(dot(n,hv),0.),48.)*.18*(.45+1.4*glint);
  // Bare rock and sand darken as pores fill. Smooth films in hollows
  // also carry a reflected view of the opposite shore and the sky.
  float rain=rainAt(xz)*smoothstep(.18,.67,fine.g+.32*(fine.a-.48));
  float wet=max(rain,max(shore.wet*.85,max(splash*.82,shoreWet)))*sat(1.-grassCover*.89)*(1.-snowCover)*(1.-woods);
  if(wet>.01){
    float facing=sat(dot(n,-rd));
    // Broken rock is too rough to mirror the sky at a glancing angle, as a smooth film does.
    float specular=wet*(.024+.83*mix(1.,.05,coast.share)*pow(1.-facing,5.));
    float rough=mix(.19,.035,wet*smoothstep(.71,.99,n.y));
    float gloss=2./(rough*rough);
    float flash=pow(sat(dot(n,hv)),gloss)*(gloss+2.)*.022;
    color=color*(1.-.23*wet-specular*.65)+sunColor*sunVis*specular*flash;
    ray=Reflection(reflect(rd,n),vec3(specular),rough);
  }
  return color;
}
`;
