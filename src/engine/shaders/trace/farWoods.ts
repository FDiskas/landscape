/** Crowns of the woods past the modelled trees. */
export const FAR_WOODS = /* glsl */ `
// ---------------------------------------------------------------- distant woods
/** Cells of the tree grid that a ray is followed through above the ground it hits, and the height (km) from which it is followed. */
const int FAR_CROWN_CELLS=14;
const float FAR_CANOPY=.027;
/** Share of that height at which a grazing ray enters the woods. */
const float SKIMMED_SHARE=.62;
/** Pixel footprints (km) over which single crowns give way to the mean colour of the woods. */
const vec2 FAR_CROWN_RANGE=vec2(.006,.016);
/** Base of a crown and its radius, as shares of the height of the tree: conifers (x) and broadleaves (y). */
const vec2 FAR_CROWN_BASE=vec2(.13,.24),FAR_CROWN_RADIUS=vec2(.185,.36);

/** Share of the distant woods drawn crown by crown. */
float farCrownShare(float fp){return 1.-smoothstep(FAR_CROWN_RANGE.x,FAR_CROWN_RANGE.y,fp);}

/** A crown on a ray: how far (km) before the ground the ray meets it, less than 0 for none; how high in the tree (0..1), and the tree. */
struct FarCrown{float before;float level;vec3 normal;float tile;vec3 seed;};

/**
 * Nearest crown in front of a ground hit. Every tree past the reach of the models stands in the cell where its model
 * would, with its species, height and colour, so that the woods go on without a line. A conifer is a cone and a
 * broadleaf an egg, over ground that is flat for the few trees that a ray passes.
 */
FarCrown farCrown(vec3 p,vec3 rd,vec3 slope,Stand stand,float shown){
  FarCrown found=FarCrown(-1.,0.,vec3(0,1,0),0.,vec3(0));
  float climb=max(-dot(rd,slope)/max(slope.y,.3),.02);
  float across=max(length(rd.xz),.0001);
  // A grazing ray would pass more trees than it can be followed through. Those farther out hide all but the tops of the
  // rest, so it is raised to skim them. Followed at its own height, it would end in the dark between the trunks.
  float reach=min(FAR_CANOPY/climb,float(FAR_CROWN_CELLS)*.62*TREE_CELL/across);
  float top=climb*reach+max(0.,FAR_CANOPY*SKIMMED_SHARE-climb*reach);
  vec2 from=p.xz-rd.xz*reach;
  vec2 q=from/TREE_CELL,way=rd.xz/TREE_CELL;
  vec2 safe=vec2(abs(way.x)>1e-5?way.x:1e-5,abs(way.y)>1e-5?way.y:1e-5);
  vec2 cell=floor(q),turn=sign(safe);
  vec2 next=(cell+step(0.,safe)-q)/safe,stride=abs(1./safe);
  for(int i=0;i<FAR_CROWN_CELLS;i++){
    ivec2 home=ivec2(cell);
    vec3 spot=treeSpot(home);
    vec2 tree=shown<=0.||isThinned(home,0,shown)?treeOf(home,spot.z,stand):vec2(0);
    if(tree.y>0.&&tree.x!=TREE_TILE_SNAG){
      vec3 seed=treeSeed(home);
      bool slim=isSlim(tree.x);
      float base=tree.y*(slim?FAR_CROWN_BASE.x:FAR_CROWN_BASE.y);
      float radius=tree.y*(slim?FAR_CROWN_RADIUS.x:FAR_CROWN_RADIUS.y)*plantWidth(tree.x,seed,TREE_CELL*.98/tree.y);
      vec2 a=from-(cell+spot.xy)*TREE_CELL;
      // The ray sinks through the canopy: it is top-climb*u over the ground after u km.
      float u=-1.;
      vec3 n;
      if(slim){
        float k=radius/(tree.y-base),w=tree.y-top;
        float A=dot(rd.xz,rd.xz)-k*k*climb*climb,B=dot(a,rd.xz)-k*k*w*climb,C=dot(a,a)-k*k*w*w;
        float D=B*B-A*C;
        if(D>0.){
          A=abs(A)>1e-6?A:1e-6;
          vec2 roots=(vec2(-B)+vec2(-1.,1.)*sqrt(D))/A;
          if(roots.x>roots.y)roots=roots.yx;
          for(int r=0;r<2;r++){
            float below=w+climb*roots[r];
            if(u<0.&&roots[r]>=0.&&below>=0.&&below<tree.y-base)u=roots[r];
          }
          vec2 out2=a+rd.xz*u;
          n=vec3(out2/max(length(out2),1e-6),k).xzy;
        }
      }else{
        float middle=.5*(tree.y+base),tall=.5*(tree.y-base);
        vec3 o=vec3(a.x/radius,(top-middle)/tall,a.y/radius),d=vec3(rd.x/radius,-climb/tall,rd.z/radius);
        float A=dot(d,d),B=dot(o,d),D=B*B-A*(dot(o,o)-1.);
        if(D>0.){
          u=(-B-sqrt(D))/A;
          vec3 at=o+d*u;
          n=vec3(at.x/radius,at.y/tall,at.z/radius);
        }
      }
      if(u>=0.&&u<reach&&reach-u>found.before)
        found=FarCrown(reach-u,sat((top-climb*u)/tree.y),normalize(n),tree.x,seed);
    }
    // A crown reaches into the next cell, so the ray is followed one cell past the first that it meets.
    if(min(next.x,next.y)>reach||found.before>=0.&&min(next.x,next.y)>reach-found.before+TREE_CELL)break;
    if(next.x<next.y){cell.x+=turn.x;next.x+=stride.x;}else{cell.y+=turn.y;next.y+=stride.y;}
  }
  return found;
}

/** Hands such a crown on as a plant that the ray has struck, to be coloured and lit as the modelled ones are. */
void strikeFarCrown(FarCrown crown,vec3 at,float fp,inout PlantProbe plants){
  vec4 boughs=solidNoise(at,LEAF_TILES.x,fp),clusters=solidNoise(at,LEAF_TILES.y,fp);
  float lump=(boughs.g-.48)*.7+(clusters.g-.48)*.5;
  // Low in the stand neighbours take the sky and then the sun. They stand in the way longer the lower the sun is.
  float hidden=sat(mix(.88,.27,smoothstep(.15,.95,crown.level))-lump*.8);
  float sunlit=smoothstep(.62-.55*max(sunDir.y,0.),1.02-.55*max(sunDir.y,0.),crown.level+lump*.35);
  vec3 lean=vec3(boughs.b-.48,boughs.g-.48,boughs.a-.48)*1.5+(clusters.gba-.48)*.9;
  plants.struck=true;
  plants.hit=vec4(0.,foliageMaterial(crown.tile),hidden,plantTone(crown.tile,crown.seed));
  plants.normal=normalize(crown.normal+lean);
  plants.shade=sunDir.y>0.?mix(.08,.80,sunlit):1.;
}
`;
