/** Tree and shrub models: conifer whorls, snags, broadleaf limbs and shrubs. */
export const PLANT_MODELS = /* glsl */ `
// ---------------------------------------------------------------- vegetation models
/** Widest cylinder (km) that bounds any tree, whatever its species. */
const float MAX_BOUND_GIRTH=TALLEST_TREE*BROADLEAF_REACH+.0015;
/** A tree or shrub in its own frame: metres from its foot, its height (m), randoms, and the world point (km). */
struct Plant{vec3 local;float height;vec3 seed;vec3 world;};

/**
 * The ground under a point: height (km), baked normal and, where trees are modelled, the forest cover loosened to
 * the reach of a crown (modelledWoods; 0 where no modelled tree can stand) and the exact forest cover (forestDensity).
 */
struct Plot{float ground;vec3 normal;float woods;float cover;};

Plot plotAt(vec2 xz,float t){return Plot(groundHeight(xz,t),bakedNormal(surfaceAt(xz)),0.,0.);}
/** Ground height (km) at a plant's foot, set a little into the soil so it never floats on the smoother rendered ground. */
float rootHeight(vec2 at){return baseHeight(at)-.0005;}
float footprintAt(vec3 p){return distance(p,eye)*pixelAngle;}

/**
 * Trunk radius (m) at height y of a tree of height h: before the species' taper, flared at the root. The widest part of the
 * flare is in the soil (TRUNK_FLARE_DEPTH below the foot), so the ground meets the trunk where it starts to narrow.
 */
float trunkBase(float h,float y){return (.09+h*.011)*(1.+.8*exp(-(max(y,0.)+TRUNK_FLARE_DEPTH)*1.1));}

/**
 * How far (m) the wind bends a tree at its relative height u: gusts travel downwind across the woods, each tree
 * sways a little out of step, the foot stays put and the tip moves most.
 */
vec2 windSway(Plant tree,float u){
  float gust=sin(windPhase-dot(tree.world.xz,WIND_DIRECTION)*GUST_RAD_PER_KM+tree.seed.x*1.5)+.5*sin(windPhase*2.3+tree.seed.z*TAU);
  return WIND_DIRECTION*gust*WIND_SWAY*tree.height*u*u;
}

/** How far (m) a trunk strays from plumb at its height: a lean, and a bow that bends the upper trunk. */
vec2 trunkSway(Plant tree){
  float a=tree.seed.x*TAU*11.,b=tree.seed.y*TAU*7.;
  float y=max(tree.local.y,0.),u=y/tree.height;
  return vec2(cos(a),sin(a))*(tree.seed.z-.5)*.07*y+vec2(cos(b),sin(b))*.035*tree.height*u*u*(tree.seed.y-.3)+windSway(tree,u);
}

/** How a conifer grows (m): branch droop per metre of reach, crown base, width, whorl spacing, foliage fill at trunk and tips, tuft depth. */
struct ConiferForm{float droop;float base;float width;float spacing;vec2 fill;float tufts;};

/** Subalpine spruce: a narrow spire of dense whorls whose branches hang like skirts. */
ConiferForm spruceForm(Plant tree){
  float h=tree.height;
  return ConiferForm(SPRUCE_DROOP,h*mix(.04,.25,tree.seed.y),h*mix(.13,.18,tree.seed.z),mix(.75,1.2,tree.seed.x),vec2(.92,.5),.45);
}
/** Larch: a looser, feathery cone of lifting branches, the trunk showing through. */
ConiferForm larchForm(Plant tree){
  float h=tree.height;
  return ConiferForm(LARCH_DROOP,h*mix(.15,.35,tree.seed.y),h*mix(.16,.21,tree.seed.z),mix(1.,1.6,tree.seed.x),vec2(.65,.28),.75);
}

/**
 * Position along the stack of whorls (tier index plus fraction). Branches
 * droop with reach, and whorls are unevenly spaced up the trunk.
 */
float whorlCoordinate(Plant tree,ConiferForm form){
  vec3 q=tree.local;
  float radial=length(q.xz);
  // A branch leaves the trunk level and bends down toward its tip; the young branches at the top hang less.
  float bend=radial*(.45+.55*sat(radial/(form.width*.9)));
  float droop=form.droop*mix(1.,.35,smoothstep(.55,1.,q.y/tree.height));
  float along=(q.y+droop*bend-form.base)/form.spacing;
  return along+.22*sin(q.y*.9+tree.seed.z*40.)+.12*sin(q.y*2.3+tree.seed.x*17.);
}

/**
 * Distance (m) to one whorl's branches (x) and how shaded the point lies among
 * them (y: 0 at the tips and on top, toward 1 at the trunk and below).
 */
vec2 whorl(Plant tree,ConiferForm form,float tier){
  if(tier<0.)return vec2(1e3,0);
  vec3 q=tree.local;
  float radial=length(q.xz);
  float along=whorlCoordinate(tree,form);
  float attach=form.base+(tier+1.)*form.spacing;
  float rise=sat((tree.height-attach)/(tree.height-form.base));
  vec3 w=hashCell(ivec3(int(tier),ivec2(tree.seed.xz*65536.)),59u);
  // Five to seven branches per whorl, each tier turned and sized on its own,
  // and each branch its own length: some broken short, a few reaching out.
  float branches=5.+floor(w.z*3.);
  float sector=(atan(q.z,q.x)/TAU+.5)*branches+w.x;
  float lobe=pow(.5+.5*cos(sector*TAU),BRANCH_SHARPNESS);
  float limb=hashCell(ivec3(int(tier),int(mod(floor(sector+.5),branches)),int(tree.seed.x*65536.)),67u).x;
  float limbLength=mix(.55,1.15,limb)*(limb<.12?.5:1.);
  float reach=form.width*pow(rise,.9)*(.8+.3*w.y)*mix(BRANCH_GAP,1.,lobe)*limbLength+.2*sat(rise*4.);
  float within=sat(radial/reach);
  float fill=mix(form.fill.x,form.fill.y,within);
  // The uneven spacing steepens the tiers, so the plate distance is scaled down to stay safe.
  float plate=(abs(along-tier-.5)-fill*.5)*form.spacing*.6;
  // The underside of a tier lies in the shade of its own branches.
  float underside=sat(.5-(along-tier-.5)/max(fill,.1));
  return vec2(max(plate,(radial-reach)*.8),sat(1.-within+.3*underside));
}

#ifndef FOLIAGE_VOLUME
/** A conifer: distance (m), material, depth in the crown and tone. Each sample tests its own whorl and the nearest one. */
vec4 conifer(Plant tree,ConiferForm form,float material){
#else
/**
 * A conifer in metres: distance to the foliage of its crown (x, negative
 * inside), shade among the branches (y, as whorl() gives it) and distance to
 * the trunk (z). Each sample tests its own whorl and the nearest one.
 */
vec3 conifer(Plant tree,ConiferForm form){
#endif
  vec3 q=tree.local;
  float radial=length(q.xz);
  float along=whorlCoordinate(tree,form);
  float tier=floor(along);
  float neighbour=along-tier<.5?-1.:1.;
  vec2 crown=vec2(1e3,0);
  for(int k=0;k<2;k++){
    vec2 branches=whorl(tree,form,tier+float(k)*neighbour);
    if(branches.x<crown.x)crown=branches;
  }
  // The crown ends in a point, not a flat top.
  crown.x=max(crown.x,(q.y-tree.height+radial*2.5)*.4);
  if(crown.x<1.){
    float fp=footprintAt(tree.world);
    // The leader at the top is a bare spike: tufts fade out up there.
    float tuftScale=mix(1.,.3,smoothstep(.78,1.,q.y/tree.height));
    // Sprays of needles along each branch, in tufts a hand or two across.
    vec4 n=volumeNoise(tree.world,.003,fp);
    vec4 spray=volumeNoise(tree.world,.0011,fp);
    crown.x+=(.5-(n.g*.6+n.b*.4))*form.tufts*2.*tuftScale+(.5-spray.g)*form.tufts*.9*tuftScale;
    // Thin foliage at the tips and the lower edge of a tier lets the sky through in small holes.
    float thin=smoothstep(.35,.8,1.-crown.y);
    crown.x=max(crown.x,(spray.r-SKY_HOLE_LEVEL)*SKY_HOLE_DEPTH*thin*smoothstep(-.5*SKY_HOLE_DEPTH,-.1,crown.x));
    // Holes make the distance an over-estimate: step a little short.
    crown.x*=.85;
  }
  // The trunk tapers to the leader's tip inside the top whorls, so no cut end shows above the needles.
  float top=tree.height*CONIFER_TRUNK_TOP;
  float bark=trunkBase(tree.height,q.y)*pow(sat(1.-q.y/top),.7);
  float trunk=max(radial-bark,q.y-top);
#ifndef FOLIAGE_VOLUME
  return crown.x<trunk?vec4(crown.x,material,crown.y,tree.seed.y):vec4(trunk,MAT_BARK,0,tree.seed.y);
#else
  return vec3(crown,trunk);
#endif
}

/** A dead spruce: a silver trunk with a broken top and the stubs of its branches. */
vec4 snag(Plant tree){
  vec3 q=tree.local;
  float h=tree.height*mix(.6,.9,tree.seed.y);
  float radial=length(q.xz);
  float bark=trunkBase(tree.height,q.y)*.8*(1.-.6*sat(q.y/h));
  float trunk=max(radial-bark,q.y-h);
  float along=(q.y+.3*radial)/.7;
  float tier=floor(along);
  vec3 w=hashCell(ivec3(int(tier),ivec2(tree.seed.xz*65536.)),61u);
  float spikes=pow(.5+.5*cos(5.*atan(q.z,q.x)+w.x*TAU),6.);
  float reach=mix(1.6,.3,sat(q.y/h))*spikes*w.y;
  float stub=max(max(abs(along-tier-.5)*.7-.035,radial-reach)*.7,q.y-h);
  return vec4(min(trunk,stub),MAT_DEADWOOD,0,tree.seed.y);
}

/** Distance (m) to the three limbs that fork from a broadleaf trunk and climb into its crown, seen through the thin underside of the foliage. */
float broadleafLimbs(Plant tree,float base,float crownCentre){
  vec3 origin=vec3(0,base*.6,0);
  float reach=(crownCentre-origin.y)/LIMB_CLIMB*.5;
  float turn=fract(tree.seed.x*9.1)*TAU;
  float nearest=1e3;
  for(int k=0;k<3;k++){
    float a=turn+float(k)*2.1+.5*sin(float(k)*5.+tree.seed.y*30.);
    vec3 dir=normalize(vec3(cos(a)*.75,LIMB_CLIMB,sin(a)*.75));
    vec3 rel=tree.local-origin;
    float along=clamp(dot(rel,dir),0.,reach);
    float radius=trunkBase(tree.height,origin.y)*.5*(1.-.7*along/reach);
    nearest=min(nearest,distance(rel,dir*along)-radius);
  }
  return nearest;
}

#ifndef FOLIAGE_VOLUME
/** A broadleaf tree: a dome of leaf clumps over a bare lower trunk. */
vec4 broadleaf(Plant tree){
#else
/** A broadleaf tree, a dome of leaf clumps over a bare lower trunk, in the parts of conifer(). */
vec3 broadleaf(Plant tree){
#endif
  vec3 q=tree.local;
  float h=tree.height;
  float base=h*mix(.2,.4,tree.seed.y);
  float width=h*mix(.24,.34,tree.seed.z);
  // Not a ball: the crown is a few lobes that swell and recede with height, off-centre over the trunk.
  float ang=atan(q.z,q.x);
  float lobes=1.+.26*sin(3.*ang+tree.seed.x*40.+q.y*.22)+.16*sin(5.*ang+tree.seed.z*30.-q.y*.31);
  // One side of the crown is fuller, as the tree grows toward the light and away from its neighbours.
  lobes*=1.+BROADLEAF_LOPSIDE*cos(ang-fract(tree.seed.z*13.7)*TAU);
  vec3 radii=vec3(width*lobes,(h-base)*.5,width*lobes);
  vec2 offset=vec2(cos(tree.seed.x*TAU*5.),sin(tree.seed.x*TAU*5.))*width*.3;
  vec3 centre=vec3(offset.x,h-radii.y,offset.y);
  float shell=length((q-centre)/radii);
  float crown=(shell-1.)*min(width,radii.y);
  if(crown<width*.6){
    float fp=footprintAt(tree.world);
    // Big lobes of foliage with sky between them, then the smaller clumps on each.
    vec4 lobeNoise=volumeNoise(tree.world,.018,fp);
    vec4 n=volumeNoise(tree.world,.008,fp);
    crown+=((.5-lobeNoise.g)*.5+(.55-(n.g*.65+n.b*.35))*.45)*width;
    // Thin foliage near the rim lets the sky through in holes a hand or two wide.
    // The underside is the thinner: more holes there.
    float lowerHalf=1.-smoothstep(base,centre.y,q.y);
    crown=max(crown,(n.r-mix(.78,.64,lowerHalf))*width*1.2*smoothstep(-.4*width,-.1*width,crown));
  }
  // The deeper pits make the distance an over-estimate: step a little short.
  crown*=.85;
  float bark=trunkBase(h,q.y)*(1.-.55*sat(q.y/h));
  float trunk=max(length(q.xz)-bark,q.y-centre.y);
  if(q.y<centre.y&&dot(q.xz,q.xz)<width*width*2.)trunk=min(trunk,broadleafLimbs(tree,base,centre.y));
#ifndef FOLIAGE_VOLUME
  return crown<trunk?vec4(crown,MAT_LEAVES,sat(1.-shell),tree.seed.y):vec4(trunk,MAT_BARK,0,tree.seed.y);
#else
  return vec3(crown,sat(1.-shell),trunk);
#endif
}

/**
 * A shrub (dwarf pine, alder, juniper, heather): a lobed cushion of its own proportions and heading,
 * sunk into the turf, its canopy pitted by dark gaps between the sprays.
 */
vec4 shrub(Plant bush){
  float size=bush.height;
  float turn=fract(bush.seed.x*13.7)*TAU;
  vec3 l=bush.local;
  l.xz=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*l.xz;
  float lobes=1.+.22*sin(3.*atan(l.z,l.x)+bush.seed.z*40.)+.12*sin(5.*atan(l.z,l.x)+bush.seed.y*23.);
  vec3 radii=size*vec3(mix(.85,1.5,fract(bush.seed.x*7.3))*lobes,mix(.5,.9,bush.seed.x),mix(.6,1.05,bush.seed.y)*lobes);
  // Three habits: about a third stand tall, narrow and open (juniper, willow), a few spread as flat mats (heather),
  // the rest are cushions. Widths stay inside SHRUB_SPAN and heights inside SHRUB_REACH.
  float upright=smoothstep(.6,.78,fract(bush.seed.y*5.3+bush.seed.x*3.1));
  float mat=1.-smoothstep(.0,.16,fract(bush.seed.z*7.9+.37))*(1.-upright);
  mat*=1.-upright;
  radii.y*=mix(mix(1.,1.55,upright),.55,mat);
  radii.xz*=mix(mix(1.,.62,upright),1.12,mat);
  float shell=length((l-vec3(0,radii.y*.25,0))/radii);
  float d=(shell-1.)*min(radii.y,radii.z*.9);
  if(d<.6){
    vec4 n=volumeNoise(bush.world,.0024,footprintAt(bush.world));
    d+=(.5-(n.g*.6+n.b*.4))*size*.5;
    // Pits between the sprays, where the canopy is open and shows the dark inside.
    d=max(d,(n.b-mix(.64,.5,upright))*size*.4);
  }
  return vec4(d,MAT_SHRUB,sat(1.-shell),bush.seed.z);
}

/** Shrub cover: thickets along forest edges, a belt of dwarf pine at the tree line, a few bushes in pasture. */
float shrubDensity(vec2 xz,float ground,float upness,float woods){
  float edge=sat(woods*3.)*(1.-smoothstep(.55,.95,woods));
  float krummholz=smoothstep(treeLine-.14,treeLine-.04,ground)*(1.-smoothstep(treeLine+.06,treeLine+.18,ground));
  float scatter=smoothstep(.45,.8,planarNoise(xz,.32,.91,0.).g);
  float level=smoothstep(.7,.85,upness);
  float dry=smoothstep(waterLevel+.003,waterLevel+.012,ground);
  float bare=1.-smoothstep(snowLine-.1,snowLine,ground);
  // Shrubs grow in thickets some tens of metres across, with open ground and the odd loner between.
  float thicket=smoothstep(.5,.66,planarNoise(xz,.075,.97,0.).b);
  return sat(edge*.85*(.25+.75*thicket)+krummholz*scatter*.9+scatter*(.025+.6*thicket*thicket))*level*dry*bare*sat(forest*1.5);
}

/** Share of shrubs drawn as a tint of the ground rather than modelled, at a distance from the eye. */
float shrubsAsTint(float fromEye){return smoothstep(SHRUB_RANGE*.6,SHRUB_RANGE,fromEye);}

#ifndef FOLIAGE_VOLUME
`;
